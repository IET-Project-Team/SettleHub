package com.settlehub.security;

import com.settlehub.entity.User;
import com.settlehub.entity.UserStatus;
import com.settlehub.repository.UserRepository;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;
import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthFilter extends OncePerRequestFilter {
    public static final String COOKIE = "settlehub_session";
    public static final String HEADER = "X-SettleHub";
    private final JwtService jwt;
    private final UserRepository users;
    private final DemoAccounts demo;

    public JwtAuthFilter(JwtService jwt, UserRepository users, DemoAccounts demo) {
        this.jwt = jwt;
        this.users = users;
        this.demo = demo;
    }

    public static boolean browser(HttpServletRequest request) {
        return "browser".equals(request.getHeader(HEADER));
    }

    public static void error(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{\"status\":" + status + ",\"error\":\"" + message + "\"}");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        var cookie = WebUtils.getCookie(request, COOKIE);
        String header = request.getHeader("Authorization");
        // Cookie requests need a non-simple header, enforced together with exact-origin CORS.
        if (cookie != null && !browser(request)) {
            error(response, 403, "Browser header required");
            return;
        }
        String token = cookie != null ? cookie.getValue() :
                header != null && header.startsWith("Bearer ") ? header.substring(7) : null;
        if (token != null) {
            try {
                Claims claims = jwt.verify(token);
                request.setAttribute(Claims.class.getName(), claims);
                users.findById(claims.get("uid", Long.class))
                        .filter(User::isEmailVerified)
                        .filter(user -> Long.valueOf(user.getSessionVersion()).equals(claims.get("version", Long.class)))
                        .filter(user -> user.getStatus() == UserStatus.ACTIVE)
                        .filter(user -> demo.allowed(user.getEmail()))
                        .filter(user -> user.getEmail().equals(claims.getSubject()))
                        .filter(user -> user.getRole().name().equals(claims.get("role")))
                        .ifPresent(this::authenticate);
            } catch (JwtException | IllegalArgumentException ignored) {
                // Invalid sessions remain anonymous. Public endpoints still allow re-login.
            }
        }
        chain.doFilter(request, response);
    }

    private void authenticate(User user) {
        var authority = new SimpleGrantedAuthority("ROLE_" + user.effectiveRole().name());
        var auth = new UsernamePasswordAuthenticationToken(user.getEmail(), null, List.of(authority));
        SecurityContextHolder.getContext().setAuthentication(auth);
    }
}
