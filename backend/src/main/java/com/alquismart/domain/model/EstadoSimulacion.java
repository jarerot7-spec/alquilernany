package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;

public enum EstadoSimulacion {
    PENDIENTE,
    ACEPTADA,
    RECHAZADA;

    public static EstadoSimulacion desdeTextoODefecto(String valor) {
        if (valor == null || valor.isBlank()) {
            return PENDIENTE;
        }
        return desdeTexto(valor);
    }

    public static EstadoSimulacion desdeTexto(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new ReglaNegocioException("El estado de la simulación es obligatorio.");
        }
        try {
            return EstadoSimulacion.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ReglaNegocioException("Estado de simulación no permitido: " + valor);
        }
    }
}
