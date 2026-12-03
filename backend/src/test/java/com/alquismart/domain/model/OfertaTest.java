package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class OfertaTest {

    @Test
    void publicarCompletaLaFechaSinReemplazarUnaExistente() {
        LocalDateTime fechaOriginal = LocalDateTime.of(2026, 11, 10, 10, 0);
        Oferta oferta = Oferta.publicar(
                "prop-1", "prop@correo.com", "Apartamento", "Alquiler céntrico",
                "Miraflores", "Av. Larco 123", "Amplio", 800.0, 800.0, 120.0,
                2, 1, 75.0, "999888777", null, fechaOriginal, fechaOriginal.plusDays(1)
        );

        assertEquals(fechaOriginal, oferta.getFechaPublicacion());
        assertEquals(800.0, oferta.getPrecio());
    }

    @Test
    void publicarRechazaDatosObligatoriosAusentesOPrecioNegativo() {
        assertThrows(ReglaNegocioException.class, () -> Oferta.publicar(
                "prop-1", null, "Apartamento", null,
                null, null, null, null, null, null,
                null, null, null, null, null, null, LocalDateTime.now()
        ));

        assertThrows(ReglaNegocioException.class, () -> Oferta.publicar(
                "prop-1", null, "Apartamento", "Alquiler",
                null, null, null, -50.0, null, null,
                null, null, null, null, null, null, LocalDateTime.now()
        ));
    }
}
