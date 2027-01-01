package com.settlehub;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.settlehub.entity.*;
import com.settlehub.repository.*;
import com.settlehub.security.*;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityIntegrationTest {
    @org.springframework.test.context.bean.override.mockito.MockitoBean
    org.springframework.mail.javamail.JavaMailSender mail;
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired CityRepository cities;
    @Autowired PasswordEncoder encoder;
    @Autowired JwtService jwt;
    private static final String PASS = "a local test passphrase";
    private static final String ME = "/api/profile/me";

    private MockHttpServletRequestBuilder submit(String operation, String email, String password) throws Exception {
        return post("/api/auth/" + operation).contentType("application/json")
                .content(json.writeValueAsBytes(Map.of("email", email, "password", password, "name", "Test User")));
    }

    private User account(String email, Role role) {
        User user = new User();
        user.setName("Test");
        user.setEmail(email);
        user.setRole(role);
        user.verifyEmail();
        user.setPasswordHash(encoder.encode(PASS));
        return users.save(user);
    }

    @Test
    void browserSessionUsesProtectedCookieAndLogoutRevokesIt() throws Exception {
        mvc.perform(submit("register", "browser@example.org", PASS).header("X-SettleHub", "browser"))
                .andExpect(status().isCreated()).andExpect(cookie().doesNotExist(JwtAuthFilter.COOKIE));
        User browser = users.findByEmailIgnoreCase("browser@example.org").orElseThrow();
        browser.verifyEmail();
        users.save(browser);
        var result = mvc.perform(submit("login", "browser@example.org", PASS).header("X-SettleHub", "browser"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(jsonPath("$.expiresAt").isNumber())
                .andExpect(cookie().httpOnly(JwtAuthFilter.COOKIE, true))
                .andExpect(cookie().secure(JwtAuthFilter.COOKIE, true)).andReturn();
        assertTrue(result.getResponse().getHeader("Set-Cookie").contains("SameSite=Strict"));
        Cookie cookie = result.getResponse().getCookie(JwtAuthFilter.COOKIE);
        mvc.perform(get(ME).cookie(cookie).header("X-SettleHub", "browser"))
                .andExpect(status().isOk()).andExpect(header().exists("X-Session-Expires"));
        mvc.perform(post("/api/auth/logout").cookie(cookie)).andExpect(status().isForbidden());
        mvc.perform(put(ME).cookie(cookie)).andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/logout").cookie(cookie).header("X-SettleHub", "browser"))
                .andExpect(status().isNoContent()).andExpect(cookie().maxAge(JwtAuthFilter.COOKIE, 0));
        mvc.perform(get(ME).cookie(cookie).header("X-SettleHub", "browser")).andExpect(status().isUnauthorized());
    }

    @Test
    void legacyDemoCannotLoginOrReuseToken() throws Exception {
        String email = DemoAccounts.EMAILS.get(0);
        assertFalse(users.existsByEmailIgnoreCase(email));
        mvc.perform(submit("register", email, PASS)).andExpect(status().isBadRequest());
        User user = account(email, Role.ADMIN);
        mvc.perform(submit("login", email, PASS)).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password"));
        mvc.perform(get(ME).header("Authorization", "Bearer " + jwt.generateToken(user)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void invalidTokenReturnsJsonAndFutureAuthRoutesArePrivate() throws Exception {
        mvc.perform(get(ME).header("Authorization", "Bearer invalid")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
        mvc.perform(get("/api/auth/private")).andExpect(status().isUnauthorized());
    }

    @Test
    void providerCannotAccessAdminAndSuspensionTakesEffectImmediately() throws Exception {
        User user = account("provider@example.org", Role.PROVIDER);
        String header = "Bearer " + jwt.generateToken(user);
        mvc.perform(get("/api/admin/private").header("Authorization", header)).andExpect(status().isForbidden());
        user.setStatus(UserStatus.SUSPENDED);
        users.save(user);
        mvc.perform(get(ME).header("Authorization", header)).andExpect(status().isUnauthorized());
        mvc.perform(submit("login", user.getEmail(), PASS)).andExpect(status().isUnauthorized());
    }

    @Test
    void deletedUserLosesAccess() throws Exception {
        User user = account("deleted@example.org", Role.USER);
        String header = "Bearer " + jwt.generateToken(user);
        users.delete(user);
        mvc.perform(get(ME).header("Authorization", header)).andExpect(status().isUnauthorized());
    }

    @Test
    void rejectsShortAndOverlongMultibytePasswords() throws Exception {
        for (String password : new String[]{"short", "अ".repeat(25)}) {
            mvc.perform(submit("register", "length@example.org", password)).andExpect(status().isBadRequest());
        }
        assertFalse(users.existsByEmailIgnoreCase("length@example.org"));
    }

    @Test
    void rejectsInvalidBudgetInactiveCityAndMalformedBody() throws Exception {
        var city = cities.save(new City("Inactive", "Test", false));
        for (var values : java.util.List.of(Map.of("budgetMin", -1), Map.of("budgetMin", 10, "budgetMax", 5),
                Map.of("cityId", city.getId()))) {
            Map<String, Object> input = new java.util.HashMap<>(values);
            input.putAll(Map.of("email", "budget@example.org", "password", PASS, "name", "Test"));
            mvc.perform(post("/api/auth/register").contentType("application/json").content(json.writeValueAsBytes(input)))
                    .andExpect(status().isBadRequest());
        }
        mvc.perform(post("/api/auth/login").contentType("application/json").content("{"))
                .andExpect(status().isBadRequest());
        assertFalse(users.existsByEmailIgnoreCase("budget@example.org"));
    }

    @Test
    void rateLimitsLoginAndRegistrationSeparately() throws Exception {
        for (String operation : new String[]{"login", "register"}) {
            for (int i = 0; i < 5; i++) {
                mvc.perform(submit(operation, DemoAccounts.EMAILS.get(2), PASS)
                        .with(req -> { req.setRemoteAddr("192.0.2.1"); return req; }))
                        .andExpect(status().is(operation.equals("login") ? 401 : 400));
            }
            mvc.perform(submit(operation, DemoAccounts.EMAILS.get(2).toUpperCase(java.util.Locale.ROOT), PASS))
                    .andExpect(status().isTooManyRequests()).andExpect(header().exists("Retry-After"));
        }
    }

    @Test
    void bearerLogoutInvalidatesSessionAndUnknownRoutesStayClosed() throws Exception {
        User user = account("logout@example.org", Role.USER);
        String auth = "Bearer " + jwt.generateToken(user);
        mvc.perform(get("/api/auth/private").header("Authorization", auth)).andExpect(status().isForbidden());
        mvc.perform(post("/api/auth/logout").header("Authorization", auth)).andExpect(status().isNoContent());
        mvc.perform(get(ME).header("Authorization", auth)).andExpect(status().isUnauthorized());
    }

    @Test
    void sessionLifetimeAndFormatAreBounded() {
        User user = account("expiry@example.org", Role.USER);
        var claims = jwt.verify(jwt.generateToken(user));
        assertEquals(900000L, claims.getExpiration().getTime() - claims.getIssuedAt().getTime());
        assertThrows(IllegalArgumentException.class, () -> jwt.verify("a.b.c.d.e"));
        assertThrows(IllegalArgumentException.class, () -> jwt.verify("a.b." + "x".repeat(2048)));
    }

    @Test
    void corsAllowsOnlyConfiguredOrigin() throws Exception {
        mvc.perform(options(ME).header("Origin", "https://untrusted.example")
                .header("Access-Control-Request-Method", "PUT")).andExpect(status().isForbidden());
        mvc.perform(options(ME).header("Origin", "http://localhost:5173")
                .header("Access-Control-Request-Method", "PUT").header("Access-Control-Request-Headers", "X-SettleHub"))
                .andExpect(status().isOk());
    }
}
