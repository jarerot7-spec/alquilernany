package com.alquismart.domain.event;

import java.time.LocalDateTime;

public record ContratoCelebradoEvent(
        Long contratoId,
        String solicitudId,
        String propietarioId,
        String inquilinoId,
        LocalDateTime ocurridoEn
) implements DomainEvent {
}
