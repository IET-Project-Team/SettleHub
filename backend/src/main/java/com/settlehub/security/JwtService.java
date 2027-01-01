package com.settlehub.security;

import com.settlehub.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.scheduling.annotation.EnableScheduling;

@Service
@EnableScheduling
public class JwtService {

    // Logout revocations and issuer share the lifetime of this single API instance.
    private final String issuer = "settlehub-" + UUID.randomUUID();
    private final ConcurrentHashMap<String, Date> revoked = new ConcurrentHashMap<>();
    private final io.jsonwebtoken.JwtParser parser;
    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String base64Secret,
            @Value("${app.jwt.expiration-ms}") long expirationMs) {
        this.signingKey = Keys.hmacShaKeyFor(Decoders.BASE64.decode(base64Secret));
        if (expirationMs <= 0 || expirationMs > 900000) {
            throw new IllegalArgumentException("Invalid access token lifetime");
        }
        this.expirationMs = expirationMs;
        this.parser = Jwts.parser().verifyWith(signingKey).requireIssuer(issuer).build();
    }

    public String generateToken(User user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + expirationMs);
        return Jwts.builder()
                .issuer(issuer)
                .id(UUID.randomUUID().toString())
                .subject(user.getEmail())
                .claim("uid", user.getId())
                .claim("version", user.getSessionVersion())
                .claim("role", user.getRole().name())
                .issuedAt(now)
                .expiration(expiry)
                .signWith(signingKey)
                .compact();
    }

    public Claims verify(String token) {
        // This API only issues compact signed tokens. Reject JWE before parsing.
        if (token.length() > 2048 || token.chars().filter(c -> c == '.').count() != 2) {
            throw new IllegalArgumentException("Invalid session format");
        }
        Claims claims = parser.parseSignedClaims(token).getPayload();
        if (claims.getExpiration() == null || claims.getId() == null || revoked.containsKey(claims.getId())) {
            throw new IllegalArgumentException("Invalid session");
        }
        return claims;
    }

    public void revoke(Claims claims) {
        revoked.put(claims.getId(), claims.getExpiration());
    }

    @Scheduled(fixedDelay = 60000)
    void purgeExpired() {
        Date now = new Date();
        revoked.values().removeIf(expiry -> !expiry.after(now));
    }
}
