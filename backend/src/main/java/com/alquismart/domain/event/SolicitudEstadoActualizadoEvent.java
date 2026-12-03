package com.alquismart.domain.event;

import com.alquismart.domain.model.EstadoSolicitud;

import java.time.LocalDateTime;

public record SolicitudEstadoActualizadoEvent(
        Long solicitudId,
        EstadoSolicitud estadoAnterior,
        EstadoSolicitud nuevoEstado,
        LocalDateTime ocurridoEn
) implements DomainEvent {
}
