package com.alquismart.domain.event;

public interface DomainEventPublisherPort {
    void publicar(DomainEvent event);
}
