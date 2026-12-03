package com.alquismart.application.service;

import com.alquismart.application.command.GuardarSimulacionCommand;
import com.alquismart.domain.event.DomainEvent;
import com.alquismart.domain.event.DomainEventPublisherPort;
import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.model.EstadoSimulacion;
import com.alquismart.domain.model.Simulacion;
import com.alquismart.domain.repository.SimulacionRepositoryPort;
import com.alquismart.domain.vo.CondicionesSimulacion;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SimulacionService {

    private final SimulacionRepositoryPort simulacionRepository;
    private final DomainEventPublisherPort eventPublisher;

    public SimulacionService(SimulacionRepositoryPort simulacionRepository,
                             DomainEventPublisherPort eventPublisher) {
        this.simulacionRepository = simulacionRepository;
        this.eventPublisher = eventPublisher;
    }

    public List<Simulacion> listarTodas() {
        return simulacionRepository.findAll();
    }

    public Simulacion crearOActualizar(GuardarSimulacionCommand command) {
        if (command.solicitudId() == null || command.solicitudId().isBlank()) {
            throw new ReglaNegocioException("solicitudId es obligatorio.");
        }
        CondicionesSimulacion condiciones = command.aCondiciones();
        LocalDateTime ahora = LocalDateTime.now();

        Simulacion simulacion = simulacionRepository.findBySolicitudId(command.solicitudId().trim())
                .map(existente -> {
                    existente.redefinirCondiciones(
                            command.propietarioId(),
                            command.inquilinoId(),
                            command.tituloOferta(),
                            condiciones,
                            ahora
                    );
                    return existente;
                })
                .orElseGet(() -> Simulacion.iniciar(
                        command.solicitudId(),
                        command.propietarioId(),
                        command.inquilinoId(),
                        command.tituloOferta(),
                        condiciones,
                        ahora
                ));

        return simulacionRepository.save(simulacion);
    }

    public Optional<Simulacion> responder(String solicitudId, String estadoTexto, String motivoRechazo) {
        return simulacionRepository.findBySolicitudId(solicitudId).map(simulacion -> {
            EstadoSimulacion respuesta = EstadoSimulacion.desdeTexto(estadoTexto);
            simulacion.responder(respuesta, motivoRechazo, LocalDateTime.now());
            List<DomainEvent> eventos = simulacion.extraerEventos();
            Simulacion guardada = simulacionRepository.save(simulacion);
            eventos.forEach(eventPublisher::publicar);
            return guardada;
        });
    }
}
