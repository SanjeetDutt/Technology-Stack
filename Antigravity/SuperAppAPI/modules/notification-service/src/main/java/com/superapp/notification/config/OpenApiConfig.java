package com.superapp.notification.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import java.util.List;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configures OpenAPI metadata and reserved JWT security scheme for Notification Service.
 */
@Configuration
public class OpenApiConfig {

    private static final String BEARER_AUTH_SCHEME = "bearerAuth";
    private static final String BEARER_SCHEME_TYPE = "bearer";
    private static final String JWT_FORMAT = "JWT";

    private final NotificationOpenApiProperties properties;

    public OpenApiConfig(NotificationOpenApiProperties properties) {
        this.properties = properties;
    }

    @Bean
    public OpenAPI notificationOpenApi() {
        SecurityScheme bearerScheme = new SecurityScheme()
                .name(BEARER_AUTH_SCHEME)
                .type(SecurityScheme.Type.HTTP)
                .scheme(BEARER_SCHEME_TYPE)
                .bearerFormat(JWT_FORMAT);

        return new OpenAPI()
                .info(new Info()
                        .title(properties.title())
                        .version(properties.version())
                        .description(properties.description()))
                .servers(List.of(new Server().url(properties.serverUrl())))
                .components(new Components().addSecuritySchemes(BEARER_AUTH_SCHEME, bearerScheme));
    }
}
