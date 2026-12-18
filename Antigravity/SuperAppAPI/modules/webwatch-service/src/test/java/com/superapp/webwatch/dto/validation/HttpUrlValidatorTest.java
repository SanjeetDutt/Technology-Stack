package com.superapp.webwatch.dto.validation;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class HttpUrlValidatorTest {

    private final HttpUrlValidator validator = new HttpUrlValidator();

    @Test
    void shouldAcceptValidHttpAndHttpsUrls() {
        assertThat(validator.isValid("https://www.google.co.in", null)).isTrue();
        assertThat(validator.isValid("http://localhost:8080/health", null)).isTrue();
        assertThat(validator.isValid("https://site.com/path?a=1#frag", null)).isTrue();
    }

    @Test
    void shouldDeferNullAndBlankToNotBlankConstraint() {
        assertThat(validator.isValid(null, null)).isTrue();
        assertThat(validator.isValid("   ", null)).isTrue();
    }

    @Test
    void shouldRejectInvalidSchemesMissingHostsAndMalformedUrls() {
        assertThat(validator.isValid("ftp://files.example.com/a", null)).isFalse();
        assertThat(validator.isValid("javascript:alert(1)", null)).isFalse();
        assertThat(validator.isValid("example.com", null)).isFalse();
        assertThat(validator.isValid("https:///no-host", null)).isFalse();
        assertThat(validator.isValid("https://bad host.com", null)).isFalse();
    }
}
