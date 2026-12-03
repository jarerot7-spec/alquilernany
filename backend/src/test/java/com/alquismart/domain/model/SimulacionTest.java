package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.CondicionesSimulacion;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class SimulacionTest {

    @Test
    void redefinirCondicionesReiniciaLaNegociacion() {
        LocalDateTime fecha = LocalDateTime.of(2026, 11, 12, 12, 0);
        CondicionesSimulacion iniciales = CondicionesSimulacion.crear(300.0, 3, 10.0, 200.0, 15, 300.0, 5, "Directa");
        Simulacion simulacion = Simulacion.reconstruir(
                1L, "sol-1", "prop-0", "inq-1", "Depto",
                iniciales, "RECHAZADA", "No acepto", fecha.minusDays(2), fecha.minusDays(1)
        );

        CondicionesSimulacion nuevas = CondicionesSimulacion.crear(500.0, 5, 15.0, 250.0, 30, 500.0, 7, "Arbitraje");
        simulacion.redefinirCondiciones("propietario-1", "inq-1", "Depto", nuevas, fecha);

        assertEquals("PENDIENTE", simulacion.getEstado());
        assertEquals("propietario-1", simulacion.getPropietarioId());
        assertEquals(500.0, simulacion.getMontoGarantia());
        assertEquals(fecha, simulacion.getFechaDefinida());
        assertNull(simulacion.getMotivoRechazo());
        assertNull(simulacion.getFechaRespuesta());
    }

    @Test
    void responderSoloAceptaEstadosDeRespuestaYEmiteEvento() {
        LocalDateTime fecha = LocalDateTime.of(2026, 11, 12, 12, 0);
        Simulacion simulacion = Simulacion.iniciar(
                "sol-1", "prop-1", "inq-1", "Depto",
                CondicionesSimulacion.crear(500.0, 5, 10.0, 100.0, 15, 500.0, 3, "Directa"),
                fecha
        );

        assertThrows(ReglaNegocioException.class,
                () -> simulacion.responder(EstadoSimulacion.PENDIENTE, null, fecha));
        assertThrows(ReglaNegocioException.class,
                () -> EstadoSimulacion.desdeTexto("EN_REVISION"));

        simulacion.responder(EstadoSimulacion.ACEPTADA, "ignorado", fecha.plusHours(2));
        assertEquals("ACEPTADA", simulacion.getEstado());
        assertNull(simulacion.getMotivoRechazo());
        assertEquals(1, simulacion.extraerEventos().size());
    }

    @Test
    void iniciarRequiereUnaSolicitud() {
        CondicionesSimulacion condiciones = CondicionesSimulacion.crear(500.0, 5, 10.0, 100.0, 15, 500.0, 3, "Directa");
        assertThrows(ReglaNegocioException.class,
                () -> Simulacion.iniciar("   ", "prop-1", "inq-1", "Depto", condiciones, LocalDateTime.now()));
    }
}
