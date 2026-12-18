package com.superapp.webwatch.exception;

/**
 * Domain exception thrown when a crawl status does not exist in the lookup table.
 */
public class InvalidCrawlStatusException extends RuntimeException {

    public InvalidCrawlStatusException(String message) {
        super(message);
    }
}
