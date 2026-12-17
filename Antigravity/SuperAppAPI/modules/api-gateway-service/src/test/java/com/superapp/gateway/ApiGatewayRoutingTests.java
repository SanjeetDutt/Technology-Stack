package com.superapp.gateway;

import com.github.tomakehurst.wiremock.client.WireMock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.contract.wiremock.AutoConfigureWireMock;
import org.springframework.cloud.gateway.filter.ratelimit.RateLimiter;
import org.springframework.cloud.gateway.filter.ratelimit.RedisRateLimiter;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.reactive.server.WebTestClient;
import reactor.core.publisher.Mono;

import java.util.Map;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.stubFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;
import static org.mockito.ArgumentMatchers.anyString;

@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "spring.cloud.config.enabled=false",
                "spring.config.import=",
                "eureka.client.enabled=false",
                "spring.cloud.discovery.client.simple.instances.webwatch-service[0].uri=http://localhost:${wiremock.server.port}",
                "spring.cloud.discovery.client.simple.instances.notification-service[0].uri=http://localhost:${wiremock.server.port}",
                "spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedOrigins=http://localhost:5173",
                "spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedMethods=GET,POST,OPTIONS",
                "spring.cloud.gateway.globalcors.cors-configurations.[/**].allowedHeaders=*",
                "spring.cloud.gateway.routes[0].id=webwatch-route",
                "spring.cloud.gateway.routes[0].uri=lb://webwatch-service",
                "spring.cloud.gateway.routes[0].predicates[0]=Path=/api/v1/web-watch,/api/v1/web-watch/**",
                "spring.cloud.gateway.routes[0].filters[0].name=RequestRateLimiter",
                "spring.cloud.gateway.routes[0].filters[0].args.key-resolver=#{@clientIpKeyResolver}",
                "spring.cloud.gateway.routes[0].filters[1].name=CircuitBreaker",
                "spring.cloud.gateway.routes[0].filters[1].args.name=webwatchCircuitBreaker",
                "spring.cloud.gateway.routes[0].filters[1].args.fallbackUri=forward:/fallback/web-watch",
                "spring.cloud.gateway.routes[1].id=webwatch-openapi-route",
                "spring.cloud.gateway.routes[1].uri=lb://webwatch-service",
                "spring.cloud.gateway.routes[1].predicates[0]=Path=/v3/api-docs/webwatch-service",
                "spring.cloud.gateway.routes[1].filters[0]=RewritePath=/v3/api-docs/webwatch-service, /v3/api-docs",
                "superapp.gateway.openapi.title=SuperApp API Gateway",
                "superapp.gateway.openapi.version=v1",
                "superapp.gateway.openapi.description=Gateway",
                "superapp.gateway.openapi.server-url=/"
        }
)
@AutoConfigureWebTestClient
@AutoConfigureWireMock(port = 0)
class ApiGatewayRoutingTests {

    @Autowired
    private WebTestClient webTestClient;

    @MockitoBean
    private RedisRateLimiter redisRateLimiter;

    @BeforeEach
    void setUp() {
        WireMock.reset();
        Mockito.when(redisRateLimiter.isAllowed(anyString(), anyString()))
                .thenReturn(Mono.just(new RateLimiter.Response(true, Map.of("X-RateLimit-Remaining", "19"))));
    }

    @Test
    void shouldRouteWebWatchAndPropagateCorrelationIdAndCors() {
        stubFor(get(urlEqualTo("/api/v1/web-watch"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .withBody("[]")));

        webTestClient.get()
                .uri("/api/v1/web-watch")
                .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                .exchange()
                .expectStatus().isOk()
                .expectHeader().exists("X-Correlation-Id")
                .expectHeader().valueEquals(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173")
                .expectBody().json("[]");
    }

    @Test
    void shouldReturn429WithRetryAfterAndStructuredErrorWhenRateLimited() {
        Mockito.when(redisRateLimiter.isAllowed(anyString(), anyString()))
                .thenReturn(Mono.just(new RateLimiter.Response(false, Map.of("X-RateLimit-Remaining", "0"))));

        webTestClient.get()
                .uri("/api/v1/web-watch")
                .exchange()
                .expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS)
                .expectHeader().exists(HttpHeaders.RETRY_AFTER)
                .expectBody()
                .jsonPath("$.status").isEqualTo(429)
                .jsonPath("$.errorCode").isEqualTo("RATE_LIMIT_EXCEEDED")
                .jsonPath("$.path").isEqualTo("/api/v1/web-watch");
    }

    @Test
    void shouldTrigger503CircuitBreakerFallbackWhenDownstreamFails() {
        stubFor(get(urlEqualTo("/api/v1/web-watch"))
                .willReturn(aResponse().withStatus(500)));

        webTestClient.get()
                .uri("/api/v1/web-watch")
                .exchange()
                .expectStatus().isEqualTo(HttpStatus.SERVICE_UNAVAILABLE)
                .expectBody()
                .jsonPath("$.status").isEqualTo(503)
                .jsonPath("$.errorCode").isEqualTo("SERVICE_UNAVAILABLE");
    }

    @Test
    void shouldProxyAggregatedOpenApiRoute() {
        stubFor(get(urlEqualTo("/v3/api-docs"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .withBody("{\"openapi\":\"3.0.1\"}")));

        webTestClient.get()
                .uri("/v3/api-docs/webwatch-service")
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.openapi").isEqualTo("3.0.1");
    }

    @Test
    void shouldExposeGatewayOpenApiDocs() {
        webTestClient.get()
                .uri("/v3/api-docs")
                .exchange()
                .expectStatus().isOk()
                .expectBody()
                .jsonPath("$.info.title").isEqualTo("SuperApp API Gateway")
                .jsonPath("$.components.securitySchemes.bearerAuth.type").isEqualTo("http");
    }
}
