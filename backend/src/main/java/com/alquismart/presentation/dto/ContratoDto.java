package com.alquismart.presentation.dto;

import com.alquismart.application.command.GuardarContratoCommand;
import com.alquismart.domain.model.Contrato;

import java.time.LocalDateTime;

public record ContratoDto(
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
    public GuardarContratoCommand toCommand() {
        return new GuardarContratoCommand(
                id,
                solicitudId,
                propietarioId,
                propietarioNombre,
                inquilinoId,
                inquilinoNombre,
                tituloOferta,
                rentaMensual,
                estado,
                fechaAceptacion,
                contenido
        );
    }

    public static ContratoDto from(Contrato contrato) {
        return new ContratoDto(
                contrato.getId(),
                contrato.getSolicitudId(),
                contrato.getPropietarioId(),
                contrato.getPropietarioNombre(),
                contrato.getInquilinoId(),
                contrato.getInquilinoNombre(),
                contrato.getTituloOferta(),
                contrato.getRentaMensual(),
                contrato.getEstado(),
                contrato.getFechaAceptacion(),
                contrato.getContenido()
        );
    }
}
