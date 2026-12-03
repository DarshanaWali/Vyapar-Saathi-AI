package com.vyaparsaathi.backend.controller;

import com.vyaparsaathi.backend.dto.HealthResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;

@RestController
@RequestMapping("/api/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping
    public ResponseEntity<HealthResponse> checkHealth() {
        boolean dbOk = false;
        String dbProduct = "Unknown";
        try (Connection conn = dataSource.getConnection()) {
            dbOk = conn.isValid(2);
            dbProduct = conn.getMetaData().getDatabaseProductName()
                    + " " + conn.getMetaData().getDatabaseProductVersion();
        } catch (Exception ignored) {
            dbOk = false;
        }
        return ResponseEntity.ok(new HealthResponse(
                dbOk ? "UP" : "DEGRADED",
                "vyapar-saathi-backend",
                dbOk,
                dbProduct,
                Instant.now()
        ));
    }
}
