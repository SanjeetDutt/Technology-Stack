package com.superapp.gateway.filter;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.superapp.gateway.dto.ErrorResponse;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.List;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.http.server.reactive.ServerHttpResponseDecorator;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

/**
 * Enriches 429 Too Many Requests responses from RequestRateLimiter with {@code Retry-After}
 * and a standardized {@link ErrorResponse} JSON body.
 */
@Component
public class RateLimitResponseGlobalFilter implements GlobalFilter, Ordered {

    private static final String DEFAULT_RETRY_AFTER_SECONDS = "1";
    private static final String RATE_LIMIT_ERROR_CODE = "RATE_LIMIT_EXCEEDED";
    private static final String RATE_LIMIT_MESSAGE = "Too many requests. Please retry after the indicated delay.";
    private static final Logger log = LoggerFactory.getLogger(RateLimitResponseGlobalFilter.class);

    private final ObjectMapper objectMapper;
    private final Tracer tracer;
    private final Clock clock;

    public RateLimitResponseGlobalFilter(ObjectMapper objectMapper, Tracer tracer, Clock clock) {
        this.objectMapper = objectMapper;
        this.tracer = tracer;
        this.clock = clock;
    }

    @Override
    public int getOrder() {
        return Ordered.HIGHEST_PRECEDENCE + 1;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpResponse originalResponse = exchange.getResponse();
        ServerHttpResponseDecorator decoratedResponse = new ServerHttpResponseDecorator(originalResponse) {
            @Override
            public Mono<Void> setComplete() {
                if (HttpStatus.TOO_MANY_REQUESTS.equals(getStatusCode())) {
                    return writeRateLimitPayload(exchange, getDelegate());
                }
                return super.setComplete();
            }
        };

        return chain.filter(exchange.mutate().response(decoratedResponse).build());
    }

    private Mono<Void> writeRateLimitPayload(ServerWebExchange exchange, ServerHttpResponse response) {
        HttpHeaders headers = response.getHeaders();
        if (!headers.containsKey(HttpHeaders.RETRY_AFTER)) {
            headers.set(HttpHeaders.RETRY_AFTER, DEFAULT_RETRY_AFTER_SECONDS);
        }
        headers.setContentType(MediaType.APPLICATION_JSON);

        String path = exchange.getRequest().getPath().value();
        String traceId = resolveTraceId(exchange);
        log.warn("Rate limit exceeded path={} traceId={}", path, traceId);

        ErrorResponse payload = new ErrorResponse(
                clock.instant(),
                HttpStatus.TOO_MANY_REQUESTS.value(),
                RATE_LIMIT_ERROR_CODE,
                RATE_LIMIT_MESSAGE,
                path,
                traceId,
                List.of()
        );

        byte[] bytes = serializePayload(payload);
        DataBuffer buffer = response.bufferFactory().wrap(bytes);
        return response.writeWith(Mono.just(buffer));
    }

    private byte[] serializePayload(ErrorResponse payload) {
        try {
            return objectMapper.writeValueAsBytes(payload);
        } catch (JsonProcessingException ex) {
            log.error("Failed to serialize 429 ErrorResponse", ex);
            return "{\"errorCode\":\"RATE_LIMIT_EXCEEDED\"}".getBytes(StandardCharsets.UTF_8);
        }
    }

    private String resolveTraceId(ServerWebExchange exchange) {
        Span currentSpan = tracer.currentSpan();
        if (currentSpan != null) {
            return currentSpan.context().traceId();
        }
        return Optional.ofNullable(exchange.getAttribute(CorrelationIdGlobalFilter.CORRELATION_ID_MDC_KEY))
                .map(Object::toString)
                .orElse("");
    }
}
