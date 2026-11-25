package com.hydroanalysis.exception;

/** Raised when user input breaks a business rule (HTTP 400). */
public class ValidationException extends HydroException {

    private static final long serialVersionUID = 1L;

    public ValidationException(String message) {
        super(message);
    }

    @Override
    public int getStatus() {
        return 400;
    }
}
