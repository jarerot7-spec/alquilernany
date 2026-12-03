package com.alquismart.presentation.controller;

import com.alquismart.application.service.AuthService;
import com.alquismart.domain.model.Usuario;
import com.alquismart.presentation.dto.AuthResponse;
import com.alquismart.presentation.dto.LoginRequest;
import com.alquismart.presentation.dto.RegistroRequest;
import com.alquismart.presentation.dto.UsuarioResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> registrar(@RequestBody RegistroRequest request) {
        Usuario usuario = authService.registrar(request.toCommand());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new AuthResponse("Cuenta creada correctamente.", UsuarioResponse.from(usuario),
                        authService.crearToken(usuario)));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        Usuario usuario = authService.login(request.toCommand());
        return ResponseEntity.ok(new AuthResponse("Inicio de sesión correcto.", UsuarioResponse.from(usuario),
                authService.crearToken(usuario)));
    }
}
