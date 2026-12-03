package com.alquismart.application.service;

import com.alquismart.application.command.CrearSolicitudCommand;
import com.alquismart.domain.event.DomainEvent;
import com.alquismart.domain.event.DomainEventPublisherPort;
import com.alquismart.domain.model.EstadoSolicitud;
import com.alquismart.domain.model.Solicitud;
import com.alquismart.domain.repository.SolicitudRepositoryPort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SolicitudService {

    private final SolicitudRepositoryPort solicitudRepository;
    private final DomainEventPublisherPort eventPublisher;

    public SolicitudService(SolicitudRepositoryPort solicitudRepository,
                            DomainEventPublisherPort eventPublisher) {
        this.solicitudRepository = solicitudRepository;
        this.eventPublisher = eventPublisher;
    }

    public List<Solicitud> listarTodas() {
        return solicitudRepository.findAll();
    }

    public List<Solicitud> listarRecibidas(String idOcorreo) {
        List<Solicitud> solicitudes = solicitudRepository.findByPropietarioId(idOcorreo);
        return solicitudes.isEmpty()
                ? solicitudRepository.findByPropietarioCorreo(idOcorreo)
                : solicitudes;
    }

    public List<Solicitud> listarEnviadas(String idOcorreo) {
        List<Solicitud> solicitudes = solicitudRepository.findBySolicitanteId(idOcorreo);
        return solicitudes.isEmpty()
                ? solicitudRepository.findBySolicitanteCorreo(idOcorreo)
                : solicitudes;
    }

    public Solicitud crear(CrearSolicitudCommand command) {
        Solicitud solicitud = command.registrarEn(LocalDateTime.now());
        return solicitudRepository.save(solicitud);
    }

    public Optional<Solicitud> actualizarEstado(Long id, String estadoTexto) {
        return solicitudRepository.findById(id).map(solicitud -> {
            if (estadoTexto == null || estadoTexto.isBlank()) {
                return solicitud;
            }
            EstadoSolicitud nuevoEstado = EstadoSolicitud.desdeTexto(estadoTexto);
            solicitud.cambiarEstado(nuevoEstado, LocalDateTime.now());
            List<DomainEvent> eventos = solicitud.extraerEventos();
            Solicitud guardada = solicitudRepository.save(solicitud);
            eventos.forEach(eventPublisher::publicar);
            return guardada;
        });
    }
}
