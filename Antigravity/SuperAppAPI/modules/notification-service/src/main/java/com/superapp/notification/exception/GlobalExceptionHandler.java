package com.superapp.notification.exception;

import com.superapp.notification.dto.ErrorResponse;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Global exception handler returning structured JSON envelopes including 404 for unimplemented routes.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final String NOT_FOUND_CODE = "ENDPOINT_NOT_FOUND";
    private static final String NOT_FOUND_MESSAGE = "Requested notification endpoint is not implemented.";
    private static final String INTERNAL_ERROR_CODE = "INTERNAL_SERVER_ERROR";
    private static final String GENERIC_ERROR_MESSAGE = "An unexpected error occurred.";

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Tracer tracer;
    private final Clock clock;

    public GlobalExceptionHandler(Tracer tracer, Clock clock) {
        this.tracer = tracer;
        this.clock = clock;
    }

    @ExceptionHandler({NoHandlerFoundException.class, NoResourceFoundException.class})
    public ResponseEntity<ErrorResponse> handleNotFound(Exception ex, HttpServletRequest request) {
        String traceId = resolveTraceId();
        log.warn("Unimplemented notification route path={} traceId={}", request.getRequestURI(), traceId);

        ErrorResponse body = new ErrorResponse(
                clock.instant(),
                HttpStatus.NOT_FOUND.value(),
                NOT_FOUND_CODE,
                NOT_FOUND_MESSAGE,
                request.getRequestURI(),
                traceId,
                List.of()
        );
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(body);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpectedException(Exception ex, HttpServletRequest request) {
        String traceId = resolveTraceId();
        log.error("Unhandled exception path={} traceId={}", request.getRequestURI(), traceId, ex);

        ErrorResponse body = new ErrorResponse(
                clock.instant(),
                HttpStatus.INTERNAL_SERVER_ERROR.value(),
                INTERNAL_ERROR_CODE,
                GENERIC_ERROR_MESSAGE,
                request.getRequestURI(),
                traceId,
                List.of()
        );
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    private String resolveTraceId() {
        Span span = tracer.currentSpan();
        return span == null ? "" : span.context().traceId();
    }
}
