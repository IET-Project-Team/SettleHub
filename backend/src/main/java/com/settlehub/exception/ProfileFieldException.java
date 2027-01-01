package com.settlehub.exception;

public class ProfileFieldException extends IllegalArgumentException {
    private final String field;

    public ProfileFieldException(String field, String message) {
        super(message);
        this.field = field;
    }

    public String field() { return field; }
}
