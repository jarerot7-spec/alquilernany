package com.alquismart.domain.repository;

import com.alquismart.domain.model.Contrato;

import java.util.List;
import java.util.Optional;

public interface ContratoRepositoryPort {
    List<Contrato> findAll();
    Optional<Contrato> findBySolicitudId(String solicitudId);
    List<Contrato> findByPropietarioId(String propietarioId);
    List<Contrato> findByInquilinoId(String inquilinoId);
    Contrato save(Contrato contrato);
}
