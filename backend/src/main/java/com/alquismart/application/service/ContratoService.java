package com.alquismart.application.service;

import com.alquismart.application.command.GuardarContratoCommand;
import com.alquismart.domain.event.DomainEvent;
import com.alquismart.domain.event.DomainEventPublisherPort;
import com.alquismart.domain.model.Contrato;
import com.alquismart.domain.model.Usuario;
import com.alquismart.domain.repository.ContratoRepositoryPort;
import com.alquismart.domain.repository.UsuarioRepositoryPort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ContratoService {

    private final ContratoRepositoryPort contratoRepository;
    private final UsuarioRepositoryPort usuarioRepository;
    private final DomainEventPublisherPort eventPublisher;

    public ContratoService(ContratoRepositoryPort contratoRepository,
                           UsuarioRepositoryPort usuarioRepository,
                           DomainEventPublisherPort eventPublisher) {
        this.contratoRepository = contratoRepository;
        this.usuarioRepository = usuarioRepository;
        this.eventPublisher = eventPublisher;
    }

    public List<Contrato> listarTodas() {
        return contratoRepository.findAll();
    }

    public List<Contrato> listarPorUsuario(String idOcorreo) {
        List<Contrato> resultado = new ArrayList<>(contratoRepository.findByPropietarioId(idOcorreo));
        List<Contrato> enviados = contratoRepository.findByInquilinoId(idOcorreo);
        enviados.stream()
                .filter(item -> resultado.stream().noneMatch(r -> r.getId().equals(item.getId())))
                .forEach(resultado::add);
        return resultado;
    }

    public Contrato crearOActualizar(GuardarContratoCommand command) {
        Optional<Usuario> inquilinoOpt = buscarUsuarioPorIdOCorreo(command.inquilinoId());
        String propietarioNombre = resolverNombre(command.propietarioNombre(), command.propietarioId());
        String inquilinoNombre = resolverNombre(command.inquilinoNombre(), command.inquilinoId());
        Long inquilinoUsuarioId = inquilinoOpt.map(Usuario::getId).orElse(null);
        LocalDateTime ahora = LocalDateTime.now();

        Contrato contrato = contratoRepository.findBySolicitudId(command.solicitudId())
                .map(existente -> {
                    existente.actualizarAcuerdo(
                            command.propietarioId(),
                            propietarioNombre,
                            command.inquilinoId(),
                            inquilinoNombre,
                            inquilinoUsuarioId,
                            command.tituloOferta(),
                            command.rentaMensual(),
                            command.estado(),
                            command.fechaAceptacion(),
                            command.contenido(),
                            ahora
                    );
                    return existente;
                })
                .orElseGet(() -> Contrato.celebrar(
                        command.solicitudId(),
                        command.propietarioId(),
                        propietarioNombre,
                        command.inquilinoId(),
                        inquilinoNombre,
                        inquilinoUsuarioId,
                        command.tituloOferta(),
                        command.rentaMensual(),
                        command.estado(),
                        command.fechaAceptacion(),
                        command.contenido(),
                        ahora
                ));

        List<DomainEvent> eventos = contrato.extraerEventos();
        Contrato guardado = contratoRepository.save(contrato);
        eventos.forEach(eventPublisher::publicar);
        return guardado;
    }

    public Optional<Contrato> obtenerPorSolicitud(String solicitudId) {
        return contratoRepository.findBySolicitudId(solicitudId);
    }

    private String resolverNombre(String nombreExplicito, String idOCorreo) {
        if (nombreExplicito != null && !nombreExplicito.isBlank()) {
            return nombreExplicito.trim();
        }
        return buscarUsuarioPorIdOCorreo(idOCorreo)
                .map(Usuario::nombreCompleto)
                .orElse("");
    }

    private Optional<Usuario> buscarUsuarioPorIdOCorreo(String idOCorreo) {
        if (idOCorreo == null || idOCorreo.isBlank()) {
            return Optional.empty();
        }
        try {
            Long id = Long.parseLong(idOCorreo.trim());
            return usuarioRepository.findById(id);
        } catch (NumberFormatException ignored) {
            return usuarioRepository.findByCorreo(idOCorreo.trim().toLowerCase())
                    .or(() -> usuarioRepository.findByCorreo(idOCorreo.trim()));
        }
    }
}
