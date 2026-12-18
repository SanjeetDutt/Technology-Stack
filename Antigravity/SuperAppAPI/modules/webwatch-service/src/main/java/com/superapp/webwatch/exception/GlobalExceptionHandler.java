package com.superapp.webwatch.exception;

import com.superapp.webwatch.dto.ErrorResponse;
import com.superapp.webwatch.dto.FieldErrorDetail;
import io.micrometer.tracing.Span;
import io.micrometer.tracing.Tracer;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Clock;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Global exception handler producing consistent, client-safe JSON error envelopes.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final String RESOURCE_NOT_FOUND_CODE = "RESOURCE_NOT_FOUND";
    private static final String VALIDATION_ERROR_CODE = "VALIDATION_FAILED";
    private static final String DUPLICATE_LABEL_CODE = "DUPLICATE_WEBSITE_LABEL";
    private static final String INVALID_CRAWL_STATUS_CODE = "INVALID_CRAWL_STATUS";
    private static final String INVALID_PARAMETER_CODE = "INVALID_PARAMETER";
    private static final String MALFORMED_BODY_CODE = "MALFORMED_REQUEST_BODY";
    private static final String INTERNAL_ERROR_CODE = "INTERNAL_SERVER_ERROR";
    private static final String VALIDATION_FAILED_MESSAGE = "Request validation failed.";
    private static final String MALFORMED_BODY_MESSAGE = "Malformed JSON request payload.";
    private static final String GENERIC_ERROR_MESSAGE = "An unexpected error occurred.";

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Tracer tracer;
    private final Clock clock;

    public GlobalExceptionHandler(Tracer tracer, Clock clock) {
        this.tracer = tracer;
        this.clock = clock;
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleResourceNotFound(
            ResourceNotFoundException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.warn("Resource not found path={} traceId={} message={}",
                request.getRequestURI(), traceId, ex.getMessage());

        return buildResponse(HttpStatus.NOT_FOUND, RESOURCE_NOT_FOUND_CODE, ex.getMessage(), request, List.of(), traceId);
    }

    @ExceptionHandler(DuplicateWebsiteLabelException.class)
    public ResponseEntity<ErrorResponse> handleDuplicateLabel(
            DuplicateWebsiteLabelException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.warn("Duplicate website label path={} traceId={} message={}",
                request.getRequestURI(), traceId, ex.getMessage());

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                DUPLICATE_LABEL_CODE,
                ex.getMessage(),
                request,
                List.of(new FieldErrorDetail("label", ex.getMessage())),
                traceId
        );
    }

    @ExceptionHandler(InvalidCrawlStatusException.class)
    public ResponseEntity<ErrorResponse> handleInvalidCrawlStatus(
            InvalidCrawlStatusException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.warn("Invalid crawl status path={} traceId={} message={}",
                request.getRequestURI(), traceId, ex.getMessage());

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                INVALID_CRAWL_STATUS_CODE,
                ex.getMessage(),
                request,
                List.of(new FieldErrorDetail("status", ex.getMessage())),
                traceId
        );
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(
            MethodArgumentTypeMismatchException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        String message = "Invalid value for parameter '" + ex.getName() + "'.";
        log.warn("Parameter type mismatch path={} traceId={} param={}",
                request.getRequestURI(), traceId, ex.getName());

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                INVALID_PARAMETER_CODE,
                message,
                request,
                List.of(new FieldErrorDetail(ex.getName(), message)),
                traceId
        );
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleMalformedBody(
            HttpMessageNotReadableException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.warn("Malformed request payload path={} traceId={}", request.getRequestURI(), traceId);

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                MALFORMED_BODY_CODE,
                MALFORMED_BODY_MESSAGE,
                request,
                List.of(),
                traceId
        );
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> handleNoResourceFound(
            NoResourceFoundException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.warn("Endpoint not found path={} traceId={}", request.getRequestURI(), traceId);

        return buildResponse(
                HttpStatus.NOT_FOUND,
                RESOURCE_NOT_FOUND_CODE,
                "Requested endpoint was not found.",
                request,
                List.of(),
                traceId
        );
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationFailure(
            MethodArgumentNotValidException ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        List<FieldErrorDetail> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldErrorDetail)
                .toList();
        log.warn("Validation failed path={} traceId={} errorCount={}",
                request.getRequestURI(), traceId, fieldErrors.size());

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                VALIDATION_ERROR_CODE,
                VALIDATION_FAILED_MESSAGE,
                request,
                fieldErrors,
                traceId
        );
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnexpectedException(
            Exception ex,
            HttpServletRequest request
    ) {
        String traceId = resolveTraceId();
        log.error("Unhandled exception path={} traceId={}", request.getRequestURI(), traceId, ex);

        return buildResponse(
                HttpStatus.INTERNAL_SERVER_ERROR,
                INTERNAL_ERROR_CODE,
                GENERIC_ERROR_MESSAGE,
                request,
                List.of(),
                traceId
        );
    }

    private ResponseEntity<ErrorResponse> buildResponse(
            HttpStatus status,
            String errorCode,
            String message,
            HttpServletRequest request,
            List<FieldErrorDetail> fieldErrors,
            String traceId
    ) {
        ErrorResponse body = new ErrorResponse(
                clock.instant(),
                status.value(),
                errorCode,
                message,
                request.getRequestURI(),
                traceId,
                fieldErrors
        );
        return ResponseEntity.status(status).body(body);
    }

    private FieldErrorDetail toFieldErrorDetail(FieldError error) {
        String message = error.getDefaultMessage() == null ? "Invalid value" : error.getDefaultMessage();
        return new FieldErrorDetail(error.getField(), message);
    }

    private String resolveTraceId() {
        Span span = tracer.currentSpan();
        return span == null ? "" : span.context().traceId();
    }
}
