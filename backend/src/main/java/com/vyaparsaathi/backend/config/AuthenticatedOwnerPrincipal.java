package com.vyaparsaathi.backend.config;

public record AuthenticatedOwnerPrincipal(
        Long userId,
        Long businessId,
        String email,
        String role
) {}
