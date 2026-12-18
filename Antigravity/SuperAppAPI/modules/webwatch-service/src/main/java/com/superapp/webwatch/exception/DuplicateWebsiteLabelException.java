package com.superapp.webwatch.exception;

/**
 * Domain exception thrown when an active website already uses the requested label.
 */
public class DuplicateWebsiteLabelException extends RuntimeException {

    public DuplicateWebsiteLabelException(String message) {
        super(message);
    }
}
