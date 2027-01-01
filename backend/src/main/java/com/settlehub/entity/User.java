package com.settlehub.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@org.hibernate.annotations.DynamicUpdate
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(length = 20)
    private String phone;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Role role = Role.USER;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserStatus status = UserStatus.ACTIVE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean emailVerified;

    @Column(nullable = false, columnDefinition = "bigint default 0")
    private long sessionVersion;

    @Column(nullable = false, columnDefinition = "varchar(16) default 'PENDING'")
    private String providerReview = "PENDING";

    @Column(length = 64, unique = true)
    private String verificationHash;
    private Instant verificationExpires;
    @Column(length = 64, unique = true)
    private String resetHash;
    private Instant resetExpires;
    @Column(length = 64)
    private String adminCodeHash;
    private Instant adminCodeExpires;

    public User() {}

    public boolean isEmailVerified() { return emailVerified; }
    public long getSessionVersion() { return sessionVersion; }
    public Role effectiveRole() {
        return role == Role.PROVIDER && !"APPROVED".equals(providerReview) ? Role.USER : role;
    }
    public String getProviderReview() { return providerReview; }
    public void reviewProvider(boolean approved) {
        providerReview = approved ? "APPROVED" : "REJECTED";
    }
    public void verification(String hash, Instant expires) {
        verificationHash = hash;
        verificationExpires = expires;
    }
    public void reset(String hash, Instant expires) {
        resetHash = hash;
        resetExpires = expires;
    }
    public void adminCode(String hash, Instant expires) {
        adminCodeHash = hash;
        adminCodeExpires = expires;
    }
    public boolean canVerify() { return verificationExpires != null && verificationExpires.isAfter(Instant.now()); }
    public boolean canReset() { return resetExpires != null && resetExpires.isAfter(Instant.now()); }
    public boolean validAdminCode(String hash) {
        return adminCodeExpires != null && adminCodeExpires.isAfter(Instant.now())
                && java.security.MessageDigest.isEqual(adminCodeHash.getBytes(java.nio.charset.StandardCharsets.US_ASCII),
                                                       hash.getBytes(java.nio.charset.StandardCharsets.US_ASCII));
    }
    public void verifyEmail() {
        emailVerified = true;
        verification(null, null);
    }
    public void replacePassword(String hash) {
        passwordHash = hash;
        sessionVersion++;
        reset(null, null);
        adminCode(null, null);
        verifyEmail();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public UserStatus getStatus() { return status; }
    public void setStatus(UserStatus status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
