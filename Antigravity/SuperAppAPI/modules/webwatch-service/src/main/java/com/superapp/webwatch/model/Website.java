package com.superapp.webwatch.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * JPA entity representing a monitored website definition.
 */
@Entity
@Table(name = "website")
@Getter
@Setter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Website {

    private static final int LABEL_MAX_LENGTH = 255;
    private static final int URL_MAX_LENGTH = 2048;

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", nullable = false, columnDefinition = "BINARY(16)")
    private UUID id;

    @Column(name = "label", nullable = false, unique = true, length = LABEL_MAX_LENGTH)
    private String label;

    @Column(name = "URL", nullable = false, length = URL_MAX_LENGTH)
    private String url;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Builder.Default
    @Column(name = "is_paused", nullable = false)
    private boolean isPaused = false;

    @Column(name = "deleted_at")
    private Instant deletedAt;
}
