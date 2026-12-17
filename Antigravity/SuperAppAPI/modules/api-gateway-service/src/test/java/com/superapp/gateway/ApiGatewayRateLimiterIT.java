package com.superapp.gateway;

import com.github.tomakehurst.wiremock.client.WireMock;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.reactive.AutoConfigureWebTestClient;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.cloud.contract.wiremock.AutoConfigureWireMock;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.reactive.server.WebTestClient;
import org.testcontainers.containers.GenericContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.utility.DockerImageName;

import static com.github.tomakehurst.wiremock.client.WireMock.aResponse;
import static com.github.tomakehurst.wiremock.client.WireMock.get;
import static com.github.tomakehurst.wiremock.client.WireMock.stubFor;
import static com.github.tomakehurst.wiremock.client.WireMock.urlEqualTo;

@Testcontainers(disabledWithoutDocker = true)
@SpringBootTest(
        webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
        properties = {
                "spring.cloud.config.enabled=false",
                "spring.config.import=",
                "eureka.client.enabled=false",
                "spring.cloud.discovery.client.simple.instances.webwatch-service[0].uri=http://localhost:${wiremock.server.port}",
                "spring.cloud.gateway.routes[0].id=webwatch-route",
                "spring.cloud.gateway.routes[0].uri=lb://webwatch-service",
                "spring.cloud.gateway.routes[0].predicates[0]=Path=/api/v1/web-watch",
                "spring.cloud.gateway.routes[0].filters[0].name=RequestRateLimiter",
                "spring.cloud.gateway.routes[0].filters[0].args.redis-rate-limiter.replenishRate=1",
                "spring.cloud.gateway.routes[0].filters[0].args.redis-rate-limiter.burstCapacity=1",
                "spring.cloud.gateway.routes[0].filters[0].args.key-resolver=#{@clientIpKeyResolver}",
                "superapp.gateway.openapi.title=SuperApp API Gateway",
                "superapp.gateway.openapi.version=v1",
                "superapp.gateway.openapi.description=Gateway",
                "superapp.gateway.openapi.server-url=/"
        }
)
@AutoConfigureWebTestClient
@AutoConfigureWireMock(port = 0)
class ApiGatewayRateLimiterIT {

    @Container
    static final GenericContainer<?> REDIS = new GenericContainer<>(DockerImageName.parse("redis:7-alpine"))
            .withExposedPorts(6379);

    @Autowired
    private WebTestClient webTestClient;

    @DynamicPropertySource
    static void registerRedisProperties(DynamicPropertyRegistry registry) {
        registry.add("spring.data.redis.host", REDIS::getHost);
        registry.add("spring.data.redis.port", () -> REDIS.getMappedPort(6379));
    }

    @BeforeEach
    void setUp() {
        WireMock.reset();
        stubFor(get(urlEqualTo("/api/v1/web-watch"))
                .willReturn(aResponse()
                        .withStatus(200)
                        .withHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .withBody("[]")));
    }

    @Test
    void shouldEnforceDistributedRedisRateLimiterAcrossRequests() {
        webTestClient.get()
                .uri("/api/v1/web-watch")
                .exchange()
                .expectStatus().isOk();

        webTestClient.get()
                .uri("/api/v1/web-watch")
                .exchange()
                .expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS)
                .expectHeader().exists(HttpHeaders.RETRY_AFTER)
                .expectBody()
                .jsonPath("$.errorCode").isEqualTo("RATE_LIMIT_EXCEEDED");
    }
}
