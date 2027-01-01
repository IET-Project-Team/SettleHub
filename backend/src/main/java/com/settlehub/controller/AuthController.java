package com.settlehub.controller;

import com.settlehub.dto.*;
import com.settlehub.security.*;
import com.settlehub.service.AuthService;
import com.settlehub.service.AccountSecurity;
import jakarta.validation.constraints.*;
import java.security.Principal;
import io.jsonwebtoken.Claims;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService auth;
    private final AccountSecurity accounts;
    private final AuthLimits limits;
    private final JwtService jwt;
    private final boolean secure;

    public AuthController(AuthService auth, AccountSecurity accounts, AuthLimits limits, JwtService jwt,
                          @Value("${app.secure-cookie:true}") boolean secure) {
        this.auth = auth;
        this.accounts = accounts;
        this.limits = limits;
        this.jwt = jwt;
        this.secure = secure;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), request.getEmail(), true)) return limited();
        auth.register(request);
        return ResponseEntity.status(201).body(Map.of("verificationRequired", true));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), request.getEmail(), false)) return limited();
        try {
            var result = auth.login(request);
            if (result.isEmpty()) return ResponseEntity.accepted().body(Map.of("adminCodeRequired", true));
            return session(result.orElseThrow(), http, HttpStatus.OK);
        } catch (AuthService.VerificationRequired e) {
            return ResponseEntity.status(403).body(Map.of("verificationRequired", true,
                    "error", "Verify your email before signing in."));
        }
    }

    public record Address(@NotBlank @Email @Size(max = 160) String email) {}
    public record Link(@NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token,
                       @NotBlank @Size(max = 72) String password) {}
    public record Change(@NotBlank @Size(max = 72) String currentPassword,
                         @NotBlank @Size(max = 72) String password) {}

    @PostMapping("/resend-verification")
    public ResponseEntity<?> resend(@Valid @RequestBody Address input, HttpServletRequest http) {
        return requestMail(input.email(), false, http);
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgot(@Valid @RequestBody Address input, HttpServletRequest http) {
        return requestMail(input.email(), true, http);
    }

    private ResponseEntity<?> requestMail(String email, boolean reset, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), email, reset ? "forgot:" : "resend:", 10, 3)) return limited();
        accounts.requestMail(email, reset);
        return ResponseEntity.accepted().body(Map.of("message", "If eligible, you will receive an email shortly."));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verify(@Valid @RequestBody Link input, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), null, "verify:", 10, 0)) return limited();
        accounts.verify(input.token(), input.password());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> reset(@Valid @RequestBody Link input, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), null, "reset:", 10, 0)) return limited();
        accounts.reset(input.token(), input.password());
        return logout(http);
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> change(@Valid @RequestBody Change input, Principal principal, HttpServletRequest http) {
        if (!limits.allow(http.getRemoteAddr(), principal.getName(), "change:", 10, 5)) return limited();
        accounts.change(principal.getName(), input.currentPassword(), input.password());
        return logout(http);
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest http) {
        revokeCurrent(http);
        var response = ResponseEntity.noContent();
        if (JwtAuthFilter.browser(http)) response.header(HttpHeaders.SET_COOKIE, cookie("", 0));
        return response.build();
    }

    private ResponseEntity<?> session(AuthResponse result, HttpServletRequest http, HttpStatus status) {
        var response = ResponseEntity.status(status);
        if (!JwtAuthFilter.browser(http)) return response.body(result);
        revokeCurrent(http);
        long expires = jwt.verify(result.getToken()).getExpiration().getTime();
        return response.header(HttpHeaders.SET_COOKIE, cookie(result.getToken(), (expires - System.currentTimeMillis()) / 1000))
                .body(Map.of("user", result.getUser(), "expiresAt", expires));
    }

    private void revokeCurrent(HttpServletRequest http) {
        if (http.getAttribute(Claims.class.getName()) instanceof Claims claims) jwt.revoke(claims);
    }

    private String cookie(String value, long seconds) {
        return ResponseCookie.from(JwtAuthFilter.COOKIE, value).httpOnly(true).secure(secure)
                .sameSite("Strict").path("/api").maxAge(seconds).build().toString();
    }

    private ResponseEntity<?> limited() {
        return ResponseEntity.status(429).header(HttpHeaders.RETRY_AFTER, "60")
                .body(Map.of("error", "Too many attempts. Try again in one minute."));
    }
}
