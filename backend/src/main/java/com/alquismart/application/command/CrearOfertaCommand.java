package com.alquismart.application.command;

import com.alquismart.domain.model.Oferta;

import java.time.LocalDateTime;

public record CrearOfertaCommand(
        Long id,
        String propietarioId,
        String propietarioCorreo,
        String tipo,
        String titulo,
        String ubicacion,
        String direccion,
        String descripcion,
        Double precio,
        Double garantia,
        Double mantenimiento,
        Integer dormitorios,
        Integer banos,
        Double area,
        String telefono,
        String foto,
        LocalDateTime fechaPublicacion
) {
    public Oferta publicarEn(LocalDateTime fechaActual) {
        return Oferta.publicar(
                propietarioId,
                propietarioCorreo,
                tipo,
                titulo,
                ubicacion,
                direccion,
                descripcion,
                precio,
                garantia,
                mantenimiento,
                dormitorios,
                banos,
                area,
                telefono,
                foto,
                fechaPublicacion,
                fechaActual
        );
    }
}
