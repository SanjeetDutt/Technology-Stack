package com.superapp.webwatch.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configures OpenAPI specification metadata and reserved JWT security scheme for WebWatch.
 */
@Configuration
public class OpenApiConfig {

    private static final String BEARER_AUTH_SCHEME = "bearerAuth";
    private static final String BEARER_SCHEME_TYPE = "bearer";
    private static final String JWT_FORMAT = "JWT";

    private final WebWatchProperties properties;

    public OpenApiConfig(WebWatchProperties properties) {
        this.properties = properties;
    }

    @Bean
    public OpenAPI webWatchOpenApi() {
        WebWatchProperties.OpenApiMetadata metadata = properties.openapi();
        SecurityScheme bearerScheme = new SecurityScheme()
                .name(BEARER_AUTH_SCHEME)
                .type(SecurityScheme.Type.HTTP)
                .scheme(BEARER_SCHEME_TYPE)
                .bearerFormat(JWT_FORMAT);

        return new OpenAPI()
                .info(new Info()
                        .title(metadata.title())
                        .version(metadata.version())
                        .description(metadata.description()))
                .servers(List.of(new Server().url(metadata.serverUrl())))
                .components(new Components().addSecuritySchemes(BEARER_AUTH_SCHEME, bearerScheme));
    }
}
