package com.superapp.webwatch.client;

import com.superapp.webwatch.dto.ChangeDetectedEvent;
import com.superapp.webwatch.service.WebWatchEventPublisher;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/**
 * Default placeholder publisher until asynchronous broker integration (Kafka) is enabled.
 */
@Component
public class NoOpWebWatchEventPublisher implements WebWatchEventPublisher {

    private static final Logger log = LoggerFactory.getLogger(NoOpWebWatchEventPublisher.class);

    @Override
    public void publishChangeDetected(ChangeDetectedEvent event) {
        log.debug("Event publisher placeholder invoked websiteId={} detectedAt={}",
                event.websiteId(), event.detectedAt());
    }
}
