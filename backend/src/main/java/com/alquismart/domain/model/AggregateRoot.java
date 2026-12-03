package com.alquismart.domain.model;

import com.alquismart.domain.event.DomainEvent;

import java.util.ArrayList;
import java.util.List;

public abstract class AggregateRoot {

    private final List<DomainEvent> domainEvents = new ArrayList<>();

    protected void registrarEvento(DomainEvent event) {
        if (event != null) {
            domainEvents.add(event);
        }
    }

    public List<DomainEvent> extraerEventos() {
        List<DomainEvent> copia = List.copyOf(domainEvents);
        domainEvents.clear();
        return copia;
    }
}
