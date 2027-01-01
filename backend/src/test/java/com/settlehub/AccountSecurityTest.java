package com.settlehub;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.settlehub.entity.*;
import com.settlehub.repository.UserRepository;
import com.settlehub.security.JwtService;
import com.settlehub.security.JwtAuthFilter;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class AccountSecurityTest {
    private static final String PASS = "language park river hills";
    private static final String NEXT = "set a new unique passphrase";
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired JwtService jwt;
    @MockitoBean JavaMailSender mail;
    private final BlockingQueue<String> inbox = new LinkedBlockingQueue<>();
    private String email;

    @BeforeEach
    void setup(TestInfo info) {
        email = info.getTestMethod().orElseThrow().getName().toLowerCase() + "@example.org";
        doAnswer(call -> {
            SimpleMailMessage msg = call.getArgument(0);
            if (email.equals(msg.getTo()[0])) inbox.add(msg.getText());
            return null;
        }).when(mail).send(any(SimpleMailMessage.class));
    }

    private ResultActions request(String path, Map<String, ?> data) throws Exception {
        return mvc.perform(post("/api/auth/" + path).contentType("application/json")
                .with(r -> { r.setRemoteAddr(email); return r; }).content(json.writeValueAsBytes(data)));
    }
    private String message() throws Exception {
        String body = inbox.poll(4, TimeUnit.SECONDS);
        assertNotNull(body);
        return body;
    }
    private String link() throws Exception {
        String text = message();
        assertTrue(text.contains("https://test.example.org/"));
        return text.split("#token=")[1].substring(0, 43);
    }
    private User getUser() { return users.findByEmailIgnoreCase(email).orElseThrow(); }
    private String register() throws Exception {
        request("register", Map.of("name", "Taylor", "email", email, "password", PASS))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.token").doesNotExist())
                .andExpect(cookie().doesNotExist(JwtAuthFilter.COOKIE));
        return link();
    }
    private ResultActions login(String password) throws Exception {
        return request("login", Map.of("email", email, "password", password));
    }
    private ResultActions redeem(String action, String token, String password) throws Exception {
        return request(action, Map.of("token", token, "password", password));
    }
    private User verified() throws Exception {
        redeem("verify-email", register(), PASS).andExpect(status().isNoContent());
        return getUser();
    }
    private String forgot() throws Exception {
        request("forgot-password", Map.of("email", email)).andExpect(status().isAccepted());
        return link();
    }

    @Test void expiredVerificationRequiresFreshMail() throws Exception {
        String token = register();
        User user = getUser();
        String hash = org.springframework.test.util.ReflectionTestUtils.getField(user, "verificationHash").toString();
        user.verification(hash, Instant.now().minusSeconds(1));
        users.save(user);
        redeem("verify-email", token, PASS).andExpect(status().isBadRequest());
        assertFalse(getUser().isEmailVerified());
    }

    @Test void unverifiedAccountCanRecoverByEmail() throws Exception {
        String verification = register();
        redeem("reset-password", forgot(), NEXT).andExpect(status().isNoContent());
        redeem("verify-email", verification, PASS).andExpect(status().isBadRequest());
        login(NEXT).andExpect(status().isOk());
    }

    @Test void adminChallengeExpires() throws Exception {
        User user = verified();
        user.setRole(Role.ADMIN);
        users.save(user);
        login(PASS).andExpect(status().isAccepted());
        String code = message().split("code is ")[1].substring(0,12);
        user = getUser();
        String hash = org.springframework.test.util.ReflectionTestUtils.getField(user, "adminCodeHash").toString();
        user.adminCode(hash, Instant.now().minusSeconds(1));
        users.save(user);
        request("login", Map.of("email",email,"password",PASS,"code",code))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.token").doesNotExist());
    }

    @Test void onlyPendingProvidersCanBeReviewed() throws Exception {
        User user = verified();
        user.setRole(Role.PROVIDER);
        users.save(user);
        String url = "/api/admin/providers/" + user.getId();
        String content = json.writeValueAsString(Map.of("approved",false));
        mvc.perform(put(url).contentType("application/json").content(content))
                .andExpect(status().isUnauthorized());
        mvc.perform(put(url).header("Authorization","Bearer " + jwt.generateToken(user))
                .contentType("application/json").content(content)).andExpect(status().isForbidden());
        email = "decline.reviewer@example.org";
        User admin = verified();
        admin.setRole(Role.ADMIN);
        users.save(admin);
        String auth = "Bearer " + jwt.generateToken(admin);
        mvc.perform(put(url).header("Authorization",auth).contentType("application/json").content(content))
                .andExpect(status().isOk());
        User reviewed = users.findById(user.getId()).orElseThrow();
        assertEquals("REJECTED", reviewed.getProviderReview());
        assertEquals(Role.USER, reviewed.effectiveRole());
        mvc.perform(put(url).header("Authorization",auth).contentType("application/json").content(content))
                .andExpect(status().isBadRequest());
    }

    @Test void verificationAndResend() throws Exception {
        String original = register();
        login(PASS).andExpect(status().isForbidden()).andExpect(jsonPath("$.verificationRequired").value(true));
        mvc.perform(get("/api/profile/me").header("Authorization","Bearer " + jwt.generateToken(getUser())))
                .andExpect(status().isUnauthorized());
        request("resend-verification", Map.of("email", email)).andExpect(status().isAccepted());
        String current = link();
        redeem("verify-email", original, PASS).andExpect(status().isBadRequest());
        redeem("reset-password", current, NEXT).andExpect(status().isBadRequest());
        redeem("verify-email", current, NEXT).andExpect(status().isBadRequest());
        redeem("verify-email", current, PASS).andExpect(status().isNoContent());
        redeem("verify-email", current, PASS).andExpect(status().isBadRequest());
        login(PASS).andExpect(status().isOk());
    }

    @Test void resetInvalidatesTokensAndSessions() throws Exception {
        String auth = "Bearer " + jwt.generateToken(verified());
        String first = forgot();
        String second = forgot();
        redeem("reset-password", first, NEXT).andExpect(status().isBadRequest());
        redeem("reset-password", second, "short").andExpect(status().isBadRequest());
        redeem("reset-password", second, PASS).andExpect(status().isBadRequest());
        redeem("reset-password", second, NEXT).andExpect(status().isNoContent());
        assertTrue(message().contains("signed out"));
        redeem("reset-password", second, NEXT).andExpect(status().isBadRequest());
        mvc.perform(get("/api/profile/me").header("Authorization", auth)).andExpect(status().isUnauthorized());
        login(PASS).andExpect(status().isUnauthorized());
        login(NEXT).andExpect(status().isOk());
    }

    @Test void concurrentResetIsSingleUse() throws Exception {
        verified();
        String token = forgot();
        var pool = Executors.newFixedThreadPool(2);
        try {
            var a = pool.submit(() -> redeem("reset-password", token, NEXT).andReturn().getResponse().getStatus());
            var b = pool.submit(() -> redeem("reset-password", token, NEXT+"2").andReturn().getResponse().getStatus());
            assertEquals(java.util.Set.of(204,400), java.util.Set.of(a.get(8,TimeUnit.SECONDS), b.get(8,TimeUnit.SECONDS)));
        } finally { pool.shutdownNow(); }
    }

    @Test void changeRequiresCurrentPassword() throws Exception {
        String auth = "Bearer " + jwt.generateToken(verified());
        String pending = forgot();
        for (String password : new String[]{NEXT, PASS}) {
            mvc.perform(post("/api/auth/change-password").header("Authorization", auth)
                    .contentType("application/json").content(json.writeValueAsBytes(
                            Map.of("currentPassword", password, "password", NEXT))))
                    .andExpect(status().is(password.equals(PASS) ? 204 : 400));
        }
        redeem("reset-password", pending, PASS).andExpect(status().isBadRequest());
        mvc.perform(get("/api/profile/me").header("Authorization", auth)).andExpect(status().isUnauthorized());
        login(NEXT).andExpect(status().isOk());
    }

    @Test void passwordChangeRevokesBothExistingSessions() throws Exception {
        verified();
        String first = loginToken();
        String second = loginToken();
        assertNotEquals(first, second);
        for (String token : new String[]{first, second}) {
            mvc.perform(get("/api/profile/me").header("Authorization", token)).andExpect(status().isOk());
        }
        mvc.perform(post("/api/auth/change-password").header("Authorization", first)
                .contentType("application/json").content(json.writeValueAsBytes(
                        Map.of("currentPassword", PASS, "password", NEXT))))
                .andExpect(status().isNoContent());
        for (String token : new String[]{first, second}) {
            mvc.perform(get("/api/profile/me").header("Authorization", token)).andExpect(status().isUnauthorized());
        }
        login(NEXT).andExpect(status().isOk());
    }

    private String loginToken() throws Exception {
        var response = login(PASS).andExpect(status().isOk()).andReturn().getResponse();
        return "Bearer " + json.readTree(response.getContentAsString()).get("token").asText();
    }

    @Test void expiredAndSuspendedAccounts() throws Exception {
        User user = verified();
        String token = forgot();
        user = getUser();
        String hash = org.springframework.test.util.ReflectionTestUtils.getField(user, "resetHash").toString();
        assertNotEquals(token, hash);
        user.reset(hash, Instant.now().minusSeconds(1));
        users.save(user);
        redeem("reset-password", token, NEXT).andExpect(status().isBadRequest());
        String valid = forgot();
        user = getUser();
        user.setStatus(UserStatus.SUSPENDED);
        users.save(user);
        redeem("reset-password", valid, NEXT).andExpect(status().isBadRequest());
    }

    @Test void unknownEmailAndThrottling() throws Exception {
        verified();
        String existing = request("forgot-password", Map.of("email", email)).andReturn().getResponse().getContentAsString();
        for (int i = 0; i < 3; i++)
            request("forgot-password", Map.of("email","missing@example.org"))
                    .andExpect(status().isAccepted()).andExpect(content().string(existing));
        request("forgot-password", Map.of("email","missing@example.org")).andExpect(status().isTooManyRequests());
    }

    @Test void adminCodeAndProviderReview() throws Exception {
        User user = verified();
        user.setRole(Role.PROVIDER);
        users.save(user);
        String url = "/api/admin/providers/" + user.getId();
        mvc.perform(get("/api/admin/providers").header("Authorization","Bearer "+jwt.generateToken(user)))
                .andExpect(status().isForbidden());
        email = "reviewer@example.org";
        User admin = verified();
        admin.setRole(Role.ADMIN);
        users.save(admin);
        login(PASS).andExpect(status().isAccepted()).andExpect(jsonPath("$.token").doesNotExist());
        String code = message().split("code is ")[1].substring(0,12);
        var body = Map.of("email",email,"password",PASS,"code",code);
        String auth = "Bearer " + json.readTree(request("login", body).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString()).get("token").asText();
        request("login",body).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/providers").header("Authorization",auth)).andExpect(status().isOk());
        mvc.perform(put(url).header("Authorization",auth).contentType("application/json")
                .content("{\"approved\":true}")).andExpect(status().isOk());
        User reviewed = users.findById(user.getId()).orElseThrow();
        assertEquals("APPROVED", reviewed.getProviderReview());
        assertEquals(Role.PROVIDER, reviewed.effectiveRole());
    }
}
