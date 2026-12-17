package com.superapp.webwatch.exception;

/**
 * Domain exception thrown when a requested WebWatch resource does not exist.
 */
public class ResourceNotFoundException extends RuntimeException {

    public ResourceNotFoundException(String message) {
        super(message);
    }
}
