package com.vyaparsaathi.backend.dto;

import java.time.Instant;

public record HealthResponse(
        String status,
        String service,
        boolean databaseConnected,
        String databaseProduct,
        Instant timestamp
) {}
