package com.superapp.webwatch.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.util.UUID;

/**
 * JPA entity representing a monitored website definition.
 */
@Entity
@Table(name = "website")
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

    @Column(name = "is_paused", nullable = false)
    private boolean isPaused;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    protected Website() {
        // Required by JPA
    }

    public Website(String label, String url, Instant createdAt, boolean isPaused) {
        this.label = label;
        this.url = url;
        this.createdAt = createdAt;
        this.isPaused = isPaused;
    }

    public UUID getId() {
        return id;
    }

    public String getLabel() {
        return label;
    }

    public String getUrl() {
        return url;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public boolean isPaused() {
        return isPaused;
    }

    public Instant getDeletedAt() {
        return deletedAt;
    }
}
