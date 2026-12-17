package com.superapp.webwatch.service;

import com.superapp.webwatch.dto.ChangeDetectedEvent;

/**
 * Port for decoupling WebWatch change notifications from synchronous API reads.
 */
public interface WebWatchEventPublisher {

    void publishChangeDetected(ChangeDetectedEvent event);
}
