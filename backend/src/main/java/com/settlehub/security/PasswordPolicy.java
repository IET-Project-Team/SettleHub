package com.settlehub.security;

import java.nio.charset.StandardCharsets;

public final class PasswordPolicy {
    private PasswordPolicy() {}

    public static boolean fitsBcrypt(String value) {
        return value.getBytes(StandardCharsets.UTF_8).length <= 72 && value.indexOf(0) < 0;
    }

    public static void validate(String value) {
        if (value.isBlank() || value.codePointCount(0, value.length()) < 15 || !fitsBcrypt(value)) {
            throw new IllegalArgumentException("Use at least 15 characters and at most 72 UTF-8 bytes");
        }
    }
}
