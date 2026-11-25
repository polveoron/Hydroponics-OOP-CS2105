package com.hydroanalysis.exception;

/** Raised when an endpoint does not support the requested HTTP method (HTTP 405). */
public class MethodNotAllowedException extends HydroException {

    private static final long serialVersionUID = 1L;

    public MethodNotAllowedException(String method) {
        super("Method not allowed: " + method);
    }

    @Override
    public int getStatus() {
        return 405;
    }
}
