package com.alquismart.presentation.dto;

public record AuthResponse(String mensaje, UsuarioResponse usuario, String token) {
}
