package com.alquismart.domain.event;

import com.alquismart.domain.model.EstadoSimulacion;

import java.time.LocalDateTime;

public record SimulacionRespondidaEvent(
        String solicitudId,
        EstadoSimulacion respuesta,
        String motivoRechazo,
        LocalDateTime ocurridoEn
) implements DomainEvent {
}
