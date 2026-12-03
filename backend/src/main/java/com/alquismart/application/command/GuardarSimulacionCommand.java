package com.alquismart.application.command;

import com.alquismart.domain.vo.CondicionesSimulacion;

import java.time.LocalDateTime;

public record GuardarSimulacionCommand(
        Long id,
        String solicitudId,
        String propietarioId,
        String inquilinoId,
        String tituloOferta,
        Double montoGarantia,
        Integer diasGracia,
        Double recargoDiario,
        Double limiteReparacion,
        Integer diasAviso,
        Double penalidadSalida,
        Integer plazoRespuesta,
        String viaResolucion,
        String estado,
        String motivoRechazo,
        LocalDateTime fechaDefinida,
        LocalDateTime fechaRespuesta
) {
    public CondicionesSimulacion aCondiciones() {
        return CondicionesSimulacion.crear(
                montoGarantia,
                diasGracia,
                recargoDiario,
                limiteReparacion,
                diasAviso,
                penalidadSalida,
                plazoRespuesta,
                viaResolucion
        );
    }
}
