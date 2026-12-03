package com.alquismart.application.command;

import java.time.LocalDateTime;

public record GuardarContratoCommand(
        Long id,
        String solicitudId,
        String propietarioId,
        String propietarioNombre,
        String inquilinoId,
        String inquilinoNombre,
        String tituloOferta,
        Double rentaMensual,
        String estado,
        LocalDateTime fechaAceptacion,
        String contenido
) {
}
