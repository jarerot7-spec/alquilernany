package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;

public enum RolUsuario {
    USUARIO,
    PROPIETARIO,
    INQUILINO,
    ADMIN;

    public static RolUsuario desdeTextoODefecto(String valor) {
        if (valor == null || valor.isBlank()) {
            return USUARIO;
        }
        try {
            return RolUsuario.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ReglaNegocioException("Rol de usuario no válido: " + valor);
        }
    }
}
