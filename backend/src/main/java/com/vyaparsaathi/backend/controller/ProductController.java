package com.vyaparsaathi.backend.controller;

import com.vyaparsaathi.backend.config.AuthenticatedOwnerPrincipal;
import com.vyaparsaathi.backend.dto.ProductDtos.CreateProductRequest;
import com.vyaparsaathi.backend.dto.ProductDtos.ProductResponse;
import com.vyaparsaathi.backend.exception.UnauthorizedException;
import com.vyaparsaathi.backend.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<ProductResponse>> listBusinessProducts(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        return ResponseEntity.ok(productService.listForBusiness(principal.businessId()));
    }

    @PostMapping
    public ResponseEntity<ProductResponse> createProduct(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal,
            @Valid @RequestBody CreateProductRequest request) {
        if (principal == null) {
            throw new UnauthorizedException("Authentication required");
        }
        ProductResponse created = productService.createForBusiness(principal.businessId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}
