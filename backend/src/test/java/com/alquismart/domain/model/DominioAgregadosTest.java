package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class DominioAgregadosTest {

    @Test
    void usuarioNormalizaCorreoYValidaCamposObligatorios() {
        Usuario usuario = Usuario.registrar(
                " Ana ", " Pérez ", "12345678", "  ANA@Correo.COM ", "999111222", "$2a$10$hash"
        );

        assertEquals("ana@correo.com", usuario.getCorreoTexto());
        assertEquals("Ana Pérez", usuario.nombreCompleto());
        assertEquals("USUARIO", usuario.getRolTexto());
        assertTrue(usuario.tienePasswordHasheado());

        assertThrows(ReglaNegocioException.class, () ->
                Usuario.registrar("Ana", "Pérez", "123", "correo-invalido", "999", "$2a$10$hash"));
    }

    @Test
    void solicitudValidaTransicionesDeEstadoYRegistraEvento() {
        LocalDateTime ahora = LocalDateTime.of(2026, 12, 1, 10, 0);
        Solicitud solicitud = Solicitud.registrar(
                "req-1", "oferta-10", "prop-1", "prop@test.com",
                "inq-1", "Luis", "luis@test.com", "999000111",
                "Depto Surco", 1200.0, 1150.0, 1200.0,
                "2027-01-01", "Me interesa", null, null, ahora
        );

        assertEquals("PENDIENTE", solicitud.getEstado());

        solicitud.cambiarEstado(EstadoSolicitud.RECHAZADA, ahora.plusHours(1));
        assertEquals("RECHAZADA", solicitud.getEstado());
        assertEquals(1, solicitud.extraerEventos().size());

        assertThrows(ReglaNegocioException.class,
                () -> solicitud.cambiarEstado(EstadoSolicitud.ACEPTADA, ahora.plusHours(2)));
    }

    @Test
    void contratoNormalizaNombresEnContenidoYGeneraVigenciaAnual() {
        LocalDateTime ahora = LocalDateTime.of(2026, 12, 2, 15, 0);
        String plantilla = "CONTRATO\nPropietario: Pendiente\nInquilino: Pendiente\nCláusula 1...";

        Contrato contrato = Contrato.celebrar(
                "sol-99", "1", "Carlos Gómez", "2", "María Torres", 2L,
                "Loft Barranco", 1500.0, null, null, plantilla, ahora
        );

        assertEquals("ACEPTADO", contrato.getEstado());
        assertEquals(ahora.toLocalDate().plusYears(1), contrato.getFechaFin());
        assertTrue(contrato.getContenido().contains("Propietario: Carlos Gómez"));
        assertTrue(contrato.getContenido().contains("Inquilino: María Torres"));
        assertEquals(1, contrato.extraerEventos().size());
    }
}
