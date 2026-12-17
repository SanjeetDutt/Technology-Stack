package com.superapp.webwatch;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

/**
 * Entry point for the WebWatch microservice.
 */
@SpringBootApplication
@ConfigurationPropertiesScan
public class WebWatchApplication {

    public static void main(String[] args) {
        SpringApplication.run(WebWatchApplication.class, args);
    }
}
