package com.settlehub.service;

import com.settlehub.entity.*;
import com.settlehub.repository.UserRepository;
import com.settlehub.security.DemoAccounts;
import com.settlehub.security.PasswordPolicy;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.*;

@Service
public class AccountSecurity {
    private final SecureRandom random = new SecureRandom();
    private final UserRepository users;
    private final PasswordEncoder passwords;
    private final ApplicationEventPublisher events;
    private final String origin;

    public AccountSecurity(UserRepository users, PasswordEncoder passwords, ApplicationEventPublisher events,
                           @Value("${app.public-url}") String origin) {
        this.users = users;
        this.passwords = passwords;
        this.events = events;
        URI url = URI.create(origin);
        if (!Set.of("https", "http").contains(url.getScheme()) || url.getHost() == null
                || url.getUserInfo() != null || url.getQuery() != null || url.getFragment() != null
                || !Set.of("", "/").contains(url.getPath())) {
            throw new IllegalArgumentException("Invalid APP_PUBLIC_URL");
        }
        this.origin = origin.replaceFirst("/$", "");
    }

    private String secret(int bytes) {
        byte[] value = new byte[bytes];
        random.nextBytes(value);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(value);
    }

    private String digest(String value) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private void send(User user, String subject, String text) {
        events.publishEvent(new AccountMail.Message(user.getEmail(), subject, text));
    }

    void invite(User user) {
        String token = secret(32);
        user.verification(digest(token), Instant.now().plusSeconds(86400));
        send(user, "Verify your SettleHub email", "Confirm your email within 24 hours. "
                + "Enter your registration password on the confirmation page.\n\n"
                + origin + "/verify-email#token=" + token
                + "\n\nIf you did not sign up, ignore this message. Never share this link.");
    }

    // Do the lookup off the request thread so responses do not disclose membership.
    @Async
    @Transactional
    public void requestMail(String email, boolean reset) {
        users.findLockedByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .filter(this::eligible).ifPresent(user -> {
                    if (reset) {
                        String token = secret(32);
                        user.reset(digest(token), Instant.now().plusSeconds(900));
                        send(user, "Reset your SettleHub password",
                                "Choose a new password within 15 minutes. This link works once.\n\n"
                                + origin + "/reset-password#token=" + token
                                + "\n\nIf you did not request this, ignore this message.");
                    } else if (!user.isEmailVerified()) {
                        invite(user);
                    }
                });
    }

    private boolean eligible(User user) {
        return user.getStatus() == UserStatus.ACTIVE && !DemoAccounts.reserved(user.getEmail());
    }

    private IllegalArgumentException invalidLink() {
        return new IllegalArgumentException("This link is invalid or expired. Request a new email.");
    }

    @Transactional
    public void verify(String token, String password) {
        User user = users.findLockedByVerificationHash(digest(token)).filter(this::eligible)
                .filter(User::canVerify).orElseThrow(this::invalidLink);
        if (!PasswordPolicy.fitsBcrypt(password) || !passwords.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Enter the password used to create this account.");
        }
        user.verifyEmail();
        user.reset(null, null);
    }

    @Transactional
    public void reset(String token, String password) {
        User user = users.findLockedByResetHash(digest(token)).filter(this::eligible)
                .filter(User::canReset).orElseThrow(this::invalidLink);
        replace(user, password);
    }

    @Transactional
    public void change(String email, String current, String password) {
        User user = users.findLockedByEmailIgnoreCase(email).filter(this::eligible)
                .filter(User::isEmailVerified).orElseThrow(() -> new IllegalArgumentException("Account unavailable"));
        if (!PasswordPolicy.fitsBcrypt(current) || !passwords.matches(current, user.getPasswordHash())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }
        replace(user, password);
    }

    private void replace(User user, String password) {
        PasswordPolicy.validate(password);
        if (passwords.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Choose a different password.");
        }
        user.replacePassword(passwords.encode(password));
        send(user, "Your SettleHub password changed",
                "All sessions have been signed out. If this was not you, reset your password immediately "
                + "and secure your email account.\n\n" + origin + "/forgot-password");
    }

    boolean checkAdmin(User user, String code) {
        if (code == null || code.isBlank()) {
            String challenge = secret(9);
            user.adminCode(digest(challenge), Instant.now().plusSeconds(300));
            send(user, "SettleHub administrator sign-in",
                    "Your one-time code is " + challenge + "\nIt expires in five minutes. Never share it.");
            return false;
        }
        if (!user.validAdminCode(digest(code.trim()))) {
            throw new BadCredentialsException("Invalid code");
        }
        user.adminCode(null, null);
        return true;
    }
}
