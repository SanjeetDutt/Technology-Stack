package com.superapp.webwatch.dto.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import java.net.MalformedURLException;
import java.net.URI;
import java.util.Set;

/**
 * Validator verifying {@code http} or {@code https} scheme, valid URI/URL syntax, and non-blank host.
 */
public class HttpUrlValidator implements ConstraintValidator<ValidHttpUrl, String> {

    private static final Set<String> ALLOWED_SCHEMES = Set.of("http", "https");

    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.isBlank()) {
            return true;
        }

        try {
            URI uri = URI.create(value);
            String scheme = uri.getScheme();
            String host = uri.getHost();
            if (scheme == null || !ALLOWED_SCHEMES.contains(scheme.toLowerCase())) {
                return false;
            }
            if (host == null || host.isBlank()) {
                return false;
            }
            uri.toURL();
            return true;
        } catch (IllegalArgumentException | MalformedURLException ex) {
            return false;
        }
    }
}
