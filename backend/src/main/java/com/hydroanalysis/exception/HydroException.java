package com.hydroanalysis.exception;

/**
 * Base class of every error the application raises on purpose.
 * Each subclass decides which HTTP status code it maps to (polymorphism),
 * so the API layer can handle all of them with a single catch block.
 */
public abstract class HydroException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    protected HydroException(String message) {
        super(message);
    }

    /** HTTP status code that represents this kind of error. */
    public abstract int getStatus();
}
