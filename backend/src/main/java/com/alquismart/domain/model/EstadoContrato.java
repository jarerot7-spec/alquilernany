package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;

public enum EstadoContrato {
    ACEPTADO,
    ACTIVO,
    FINALIZADO,
    CANCELADO;

    public static EstadoContrato desdeTextoODefecto(String valor) {
        if (valor == null || valor.isBlank()) {
            return ACEPTADO;
        }
        try {
            return EstadoContrato.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ReglaNegocioException("Estado de contrato no válido: " + valor);
        }
    }
}
