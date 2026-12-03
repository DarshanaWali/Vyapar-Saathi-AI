package com.vyaparsaathi.backend.controller;

import com.vyaparsaathi.backend.config.AuthenticatedOwnerPrincipal;
import com.vyaparsaathi.backend.dto.InventoryDtos.CreateRawMaterialRequest;
import com.vyaparsaathi.backend.dto.InventoryDtos.InventorySummaryResponse;
import com.vyaparsaathi.backend.dto.InventoryDtos.RawMaterialResponse;
import com.vyaparsaathi.backend.exception.UnauthorizedException;
import com.vyaparsaathi.backend.service.InventoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    public ResponseEntity<InventorySummaryResponse> getBusinessInventory(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return ResponseEntity.ok(inventoryService.getInventoryForBusiness(principal.businessId()));
    }

    @PostMapping("/materials")
    public ResponseEntity<RawMaterialResponse> createRawMaterial(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal,
            @Valid @RequestBody CreateRawMaterialRequest request) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        RawMaterialResponse created = inventoryService.addRawMaterial(principal.businessId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
