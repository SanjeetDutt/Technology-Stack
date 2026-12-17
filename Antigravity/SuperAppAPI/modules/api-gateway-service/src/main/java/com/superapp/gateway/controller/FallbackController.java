package com.superapp.gateway.controller;

import com.superapp.gateway.dto.ErrorResponse;
import com.superapp.gateway.filter.CorrelationIdGlobalFilter;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import java.time.Clock;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.support.ServerWebExchangeUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Circuit-breaker fallback endpoints returning structured 503 Service Unavailable responses.
 */
@RestController
@RequestMapping("/fallback")
public class FallbackController {

    private static final String SERVICE_UNAVAILABLE_CODE = "SERVICE_UNAVAILABLE";
    private static final String WEBWATCH_UNAVAILABLE_MSG =
            "WebWatch service is currently unavailable. Please try again later.";
    private static final String NOTIFICATION_UNAVAILABLE_MSG =
            "Notification service is currently unavailable. Please try again later.";

    private static final Logger log = LoggerFactory.getLogger(FallbackController.class);

    private final Tracer tracer;
    private final Clock clock;

    public FallbackController(Tracer tracer, Clock clock) {
        this.tracer = tracer;
        this.clock = clock;
    }

    @RequestMapping("/web-watch")
    public Mono<ResponseEntity<ErrorResponse>> webWatchFallback(ServerWebExchange exchange) {
        return buildUnavailableResponse("webwatch-service", WEBWATCH_UNAVAILABLE_MSG, exchange);
    }

    @RequestMapping("/notification")
    public Mono<ResponseEntity<ErrorResponse>> notificationFallback(ServerWebExchange exchange) {
        return buildUnavailableResponse("notification-service", NOTIFICATION_UNAVAILABLE_MSG, exchange);
    }

    private Mono<ResponseEntity<ErrorResponse>> buildUnavailableResponse(
            String serviceName,
            String message,
            ServerWebExchange exchange
    ) {
        Throwable cause = exchange.getAttribute(ServerWebExchangeUtils.CIRCUITBREAKER_EXECUTION_EXCEPTION_ATTR);
        String originalPath = resolveOriginalPath(exchange);
        String traceId = resolveTraceId(exchange);

        if (cause != null) {
            log.warn("Circuit breaker fallback triggered service={} path={} traceId={}",
                    serviceName, originalPath, traceId, cause);
        } else {
            log.warn("Circuit breaker fallback triggered service={} path={} traceId={}",
                    serviceName, originalPath, traceId);
        }

        ErrorResponse body = new ErrorResponse(
                clock.instant(),
                HttpStatus.SERVICE_UNAVAILABLE.value(),
                SERVICE_UNAVAILABLE_CODE,
                message,
                originalPath,
                traceId,
                List.of()
        );
        return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(body));
    }

    private String resolveOriginalPath(ServerWebExchange exchange) {
        return Optional.ofNullable(exchange.getAttribute(ServerWebExchangeUtils.GATEWAY_REQUEST_URL_ATTR))
                .map(Object::toString)
                .orElse(exchange.getRequest().getPath().value());
    }

    private String resolveTraceId(ServerWebExchange exchange) {
        Span span = tracer.currentSpan();
        if (span != null) {
            return span.context().traceId();
        }
        return Optional.ofNullable(exchange.getAttribute(CorrelationIdGlobalFilter.CORRELATION_ID_MDC_KEY))
                .map(Object::toString)
                .orElse("");
    }
}
