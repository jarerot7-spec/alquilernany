package com.alquismart.infrastructure.persistence.adapter;

import com.alquismart.domain.model.Contrato;
import com.alquismart.domain.repository.ContratoRepositoryPort;
import com.alquismart.infrastructure.persistence.entity.ContratoJpaEntity;
import com.alquismart.infrastructure.persistence.repository.ContratoRepository;
import com.alquismart.infrastructure.persistence.repository.UsuarioRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Repository
@Transactional(readOnly = true)
public class ContratoRepositoryAdapter implements ContratoRepositoryPort {

    private final ContratoRepository contratoRepository;
    private final UsuarioRepository usuarioRepository;

    public ContratoRepositoryAdapter(ContratoRepository contratoRepository,
                                     UsuarioRepository usuarioRepository) {
        this.contratoRepository = contratoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public List<Contrato> findAll() {
        return contratoRepository.findAll().stream().map(this::toDomain).toList();
    }

    @Override
    public Optional<Contrato> findBySolicitudId(String solicitudId) {
        return contratoRepository.findBySolicitudId(solicitudId).map(this::toDomain);
    }

    @Override
    public List<Contrato> findByPropietarioId(String propietarioId) {
        return contratoRepository.findByPropietarioId(propietarioId).stream().map(this::toDomain).toList();
    }

    @Override
    public List<Contrato> findByInquilinoId(String inquilinoId) {
        return contratoRepository.findByInquilinoId(inquilinoId).stream().map(this::toDomain).toList();
    }

    @Override
    @Transactional
    public Contrato save(Contrato contrato) {
        ContratoJpaEntity saved = contratoRepository.save(toJpa(contrato));
        return toDomain(saved);
    }

    private ContratoJpaEntity toJpa(Contrato contrato) {
        ContratoJpaEntity entity = new ContratoJpaEntity();
        entity.setId(contrato.getId());
        entity.setSolicitudId(contrato.getSolicitudId());
        entity.setPropietarioId(contrato.getPropietarioId());
        entity.setPropietarioNombre(contrato.getPropietarioNombre());
        entity.setInquilinoId(contrato.getInquilinoId());
        entity.setInquilinoNombre(contrato.getInquilinoNombre());
        entity.setTituloOferta(contrato.getTituloOferta());
        entity.setDescripcion(contrato.getDescripcion());
        entity.setRentaMensual(contrato.getRentaMensual());
        entity.setMonto(contrato.getMonto());
        entity.setEstado(contrato.getEstado());
        entity.setFechaInicio(contrato.getFechaInicio());
        entity.setFechaFin(contrato.getFechaFin());
        entity.setFechaAceptacion(contrato.getFechaAceptacion());
        entity.setContenido(contrato.getContenido());
        if (contrato.getInquilinoUsuarioId() != null) {
            usuarioRepository.findById(contrato.getInquilinoUsuarioId()).ifPresent(entity::setUsuario);
        }
        return entity;
    }

    private Contrato toDomain(ContratoJpaEntity entity) {
        Long usuarioId = entity.getUsuario() != null ? entity.getUsuario().getId() : null;
        return Contrato.reconstruir(
                entity.getId(),
                entity.getSolicitudId(),
                entity.getPropietarioId(),
                entity.getPropietarioNombre(),
                entity.getInquilinoId(),
                entity.getInquilinoNombre(),
                usuarioId,
                entity.getTituloOferta(),
                entity.getDescripcion(),
                entity.getRentaMensual(),
                entity.getMonto(),
                entity.getEstado(),
                entity.getFechaInicio(),
                entity.getFechaFin(),
                entity.getFechaAceptacion(),
                entity.getContenido()
        );
    }
}
