package com.settlehub.security;

import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class DemoAccounts {
    public static final List<String> EMAILS = List.of(
            "admin@settlehub.in",
            "rajesh.owner@settlehub.in",
            "sneha.owner@settlehub.in",
            "aarav.it@settlehub.in",
            "priya.dev@settlehub.in",
            "rohan.student@settlehub.in");
    private final boolean enabled;

    public DemoAccounts(Environment environment) {
        enabled = environment.acceptsProfiles(Profiles.of("dev & demo & !prod"));
    }

    public boolean allowed(String email) {
        return enabled || !reserved(email);
    }

    public static boolean reserved(String email) {
        return EMAILS.stream().anyMatch(email::equalsIgnoreCase);
    }
}
