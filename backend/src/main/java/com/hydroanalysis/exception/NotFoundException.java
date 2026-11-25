package com.hydroanalysis.exception;

/** Raised when a property or reading does not exist (HTTP 404). */
public class NotFoundException extends HydroException {

    private static final long serialVersionUID = 1L;

    public NotFoundException(String what, String id) {
        super(what + " not found: " + id);
    }

    @Override
    public int getStatus() {
        return 404;
    }
}
