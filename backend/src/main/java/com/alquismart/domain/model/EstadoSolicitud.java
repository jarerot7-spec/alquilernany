package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;

public enum EstadoSolicitud {
    PENDIENTE,
    ACEPTADA,
    RECHAZADA,
    CANCELADA;

    public static EstadoSolicitud desdeTextoODefecto(String valor) {
        if (valor == null || valor.isBlank()) {
            return PENDIENTE;
        }
        return desdeTexto(valor);
    }

    public static EstadoSolicitud desdeTexto(String valor) {
        if (valor == null || valor.isBlank()) {
            throw new ReglaNegocioException("El estado de la solicitud es obligatorio.");
        }
        try {
            return EstadoSolicitud.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new ReglaNegocioException("Estado de solicitud no permitido: " + valor);
        }
    }

    public boolean puedeTransicionarA(EstadoSolicitud destino) {
        if (destino == null) {
            return false;
        }
        if (this == destino) {
            return true;
        }
        return switch (this) {
            case PENDIENTE -> true;
            case ACEPTADA -> destino == CANCELADA;
            case RECHAZADA, CANCELADA -> false;
        };
    }
}
