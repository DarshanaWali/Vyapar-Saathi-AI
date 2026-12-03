package com.vyaparsaathi.backend.controller;

import com.vyaparsaathi.backend.config.AuthenticatedOwnerPrincipal;
import com.vyaparsaathi.backend.dto.AuthDtos.AuthResponse;
import com.vyaparsaathi.backend.dto.AuthDtos.LoginRequest;
import com.vyaparsaathi.backend.dto.AuthDtos.RegisterRequest;
import com.vyaparsaathi.backend.service.AuthService;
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
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> me(
            @AuthenticationPrincipal AuthenticatedOwnerPrincipal principal) {
        return ResponseEntity.ok(authService.currentSession(principal.userId()));
    }
}
