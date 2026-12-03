package com.alquismart.application.command;

import com.alquismart.domain.model.Solicitud;

import java.time.LocalDateTime;

public record CrearSolicitudCommand(
        Long id,
        String clientRequestId,
        String ofertaId,
        String propietarioId,
        String propietarioCorreo,
        String solicitanteId,
        String solicitanteNombre,
        String solicitanteCorreo,
        String solicitanteTelefono,
        String tituloOferta,
        Double precioPublicado,
        Double precioPropuesto,
        Double garantiaPropuesta,
        String fechaIngreso,
        String mensaje,
        String estado,
        LocalDateTime fechaSolicitud
) {
    public Solicitud registrarEn(LocalDateTime fechaActual) {
        return Solicitud.registrar(
                clientRequestId,
                ofertaId,
                propietarioId,
                propietarioCorreo,
                solicitanteId,
                solicitanteNombre,
                solicitanteCorreo,
                solicitanteTelefono,
                tituloOferta,
                precioPublicado,
                precioPropuesto,
                garantiaPropuesta,
                fechaIngreso,
                mensaje,
                estado,
                fechaSolicitud,
                fechaActual
        );
    }
}
