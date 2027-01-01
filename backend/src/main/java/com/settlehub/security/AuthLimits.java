package com.settlehub.security;

import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

@Component
public class AuthLimits {
    private static final long WINDOW_MS = 60_000;
    private final Map<String, Integer> counts = new HashMap<>();
    private long reset = System.currentTimeMillis() + WINDOW_MS;

    // Fixed one-minute window per API process. Bound memory even for many distinct addresses.
    public boolean allow(String ip, String email, boolean registration) {
        return allow(ip, email, registration ? "register:" : "login:", registration ? 10 : 30, 5);
    }

    public synchronized boolean allow(String ip, String email, String operation, int perIp, int perEmail) {
        if (System.currentTimeMillis() >= reset) {
            counts.clear();
            reset = System.currentTimeMillis() + WINDOW_MS;
        }
        return take(operation + "ip:" + ip, perIp)
                && (email == null || take(operation + "email:" + email.trim().toLowerCase(Locale.ROOT), perEmail));
    }

    private boolean take(String key, int limit) {
        if (counts.size() >= 50000 && !counts.containsKey(key)) return false;
        return counts.merge(key, 1, Integer::sum) <= limit;
    }
}
