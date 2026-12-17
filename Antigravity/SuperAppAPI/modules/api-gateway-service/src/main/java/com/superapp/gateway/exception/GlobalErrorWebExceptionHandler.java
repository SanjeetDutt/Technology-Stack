package com.superapp.gateway.exception;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.superapp.gateway.dto.ErrorResponse;
import com.superapp.gateway.filter.CorrelationIdGlobalFilter;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.web.reactive.error.ErrorWebExceptionHandler;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Global WebFlux error handler converting unhandled gateway exceptions into structured JSON.
 */
@Component
@Order(-2)
public class GlobalErrorWebExceptionHandler implements ErrorWebExceptionHandler {

    private static final String INTERNAL_ERROR_CODE = "GATEWAY_INTERNAL_ERROR";
    private static final String NOT_FOUND_CODE = "ROUTE_NOT_FOUND";
    private static final String UNAVAILABLE_CODE = "SERVICE_UNAVAILABLE";
    private static final String GENERIC_ERROR_MESSAGE = "An unexpected gateway error occurred.";

    private static final Logger log = LoggerFactory.getLogger(GlobalErrorWebExceptionHandler.class);

    private final ObjectMapper objectMapper;
    private final Tracer tracer;
    private final Clock clock;

    public GlobalErrorWebExceptionHandler(ObjectMapper objectMapper, Tracer tracer, Clock clock) {
        this.objectMapper = objectMapper;
        this.tracer = tracer;
        this.clock = clock;
    }

    @Override
    public Mono<Void> handle(ServerWebExchange exchange, Throwable ex) {
        if (exchange.getResponse().isCommitted()) {
            return Mono.error(ex);
        }

        HttpStatusCode statusCode = resolveStatus(ex);
        String errorCode = resolveErrorCode(statusCode);
        String message = resolveClientMessage(statusCode, ex);
        String path = exchange.getRequest().getPath().value();
        String traceId = resolveTraceId(exchange);

        if (statusCode.is5xxServerError()) {
            log.error("Gateway error status={} path={} traceId={}", statusCode.value(), path, traceId, ex);
        } else {
            log.warn("Gateway client error status={} path={} traceId={}", statusCode.value(), path, traceId);
        }

        exchange.getResponse().setStatusCode(statusCode);
        exchange.getResponse().getHeaders().setContentType(MediaType.APPLICATION_JSON);

        ErrorResponse body = new ErrorResponse(
                clock.instant(),
                statusCode.value(),
                errorCode,
                message,
                path,
                traceId,
                List.of()
        );

        byte[] bytes = serialize(body);
        DataBuffer buffer = exchange.getResponse().bufferFactory().wrap(bytes);
        return exchange.getResponse().writeWith(Mono.just(buffer));
    }

    private HttpStatusCode resolveStatus(Throwable ex) {
        if (ex instanceof ResponseStatusException rse) {
            return rse.getStatusCode();
        }
        return HttpStatus.INTERNAL_SERVER_ERROR;
    }

    private String resolveErrorCode(HttpStatusCode statusCode) {
        if (statusCode.value() == HttpStatus.NOT_FOUND.value()) {
            return NOT_FOUND_CODE;
        }
        if (statusCode.value() == HttpStatus.SERVICE_UNAVAILABLE.value()) {
            return UNAVAILABLE_CODE;
        }
        return INTERNAL_ERROR_CODE;
    }

    private String resolveClientMessage(HttpStatusCode statusCode, Throwable ex) {
        if (statusCode.is5xxServerError()) {
            return GENERIC_ERROR_MESSAGE;
        }
        if (ex instanceof ResponseStatusException rse && rse.getReason() != null) {
            return rse.getReason();
        }
        return statusCode.toString();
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

    private byte[] serialize(ErrorResponse body) {
        try {
            return objectMapper.writeValueAsBytes(body);
        } catch (JsonProcessingException ex) {
            log.error("Failed to serialize ErrorResponse", ex);
            return "{\"errorCode\":\"GATEWAY_INTERNAL_ERROR\"}".getBytes(StandardCharsets.UTF_8);
        }
    }
}
