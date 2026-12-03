package com.alquismart.domain.model;

import com.alquismart.domain.event.SimulacionRespondidaEvent;
import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.CondicionesSimulacion;
import com.alquismart.domain.vo.MontoMonetario;

import java.time.LocalDateTime;

public class Simulacion extends AggregateRoot {

    private final Long id;
    private final String solicitudId;
    private String propietarioId;
    private String inquilinoId;
    private String tituloOferta;
    private CondicionesSimulacion condiciones;
    private EstadoSimulacion estado;
    private String motivoRechazo;
    private LocalDateTime fechaDefinida;
    private LocalDateTime fechaRespuesta;

    private Simulacion(Long id, String solicitudId, String propietarioId, String inquilinoId,
                       String tituloOferta, CondicionesSimulacion condiciones, EstadoSimulacion estado,
                       String motivoRechazo, LocalDateTime fechaDefinida, LocalDateTime fechaRespuesta) {
        if (solicitudId == null || solicitudId.isBlank()) {
            throw new ReglaNegocioException("solicitudId es obligatorio.");
        }
        if (condiciones == null) {
            throw new ReglaNegocioException("Las condiciones de la simulación son obligatorias.");
        }
        this.id = id;
        this.solicitudId = solicitudId.trim();
        this.propietarioId = propietarioId;
        this.inquilinoId = inquilinoId;
        this.tituloOferta = tituloOferta;
        this.condiciones = condiciones;
        this.estado = estado != null ? estado : EstadoSimulacion.PENDIENTE;
        this.motivoRechazo = motivoRechazo;
        this.fechaDefinida = fechaDefinida;
        this.fechaRespuesta = fechaRespuesta;
    }

    public static Simulacion iniciar(
            String solicitudId,
            String propietarioId,
            String inquilinoId,
            String tituloOferta,
            CondicionesSimulacion condiciones,
            LocalDateTime fechaDefinida
    ) {
        return new Simulacion(
                null,
                solicitudId,
                propietarioId,
                inquilinoId,
                tituloOferta,
                condiciones,
                EstadoSimulacion.PENDIENTE,
                null,
                fechaDefinida,
                null
        );
    }

    public static Simulacion reconstruir(
            Long id,
            String solicitudId,
            String propietarioId,
            String inquilinoId,
            String tituloOferta,
            CondicionesSimulacion condiciones,
            String estado,
            String motivoRechazo,
            LocalDateTime fechaDefinida,
            LocalDateTime fechaRespuesta
    ) {
        return new Simulacion(
                id,
                solicitudId,
                propietarioId,
                inquilinoId,
                tituloOferta,
                condiciones,
                EstadoSimulacion.desdeTextoODefecto(estado),
                motivoRechazo,
                fechaDefinida,
                fechaRespuesta
        );
    }

    public void redefinirCondiciones(
            String propietarioId,
            String inquilinoId,
            String tituloOferta,
            CondicionesSimulacion nuevasCondiciones,
            LocalDateTime fecha
    ) {
        if (nuevasCondiciones == null) {
            throw new ReglaNegocioException("Las nuevas condiciones de simulación son obligatorias.");
        }
        this.propietarioId = propietarioId;
        this.inquilinoId = inquilinoId;
        this.tituloOferta = tituloOferta;
        this.condiciones = nuevasCondiciones;
        this.estado = EstadoSimulacion.PENDIENTE;
        this.motivoRechazo = null;
        this.fechaRespuesta = null;
        this.fechaDefinida = fecha;
    }

    public void responder(EstadoSimulacion respuesta, String motivo, LocalDateTime fecha) {
        if (respuesta != EstadoSimulacion.ACEPTADA && respuesta != EstadoSimulacion.RECHAZADA) {
            throw new ReglaNegocioException("Solo se puede responder ACEPTADA o RECHAZADA a una simulación.");
        }
        this.estado = respuesta;
        this.motivoRechazo = respuesta == EstadoSimulacion.RECHAZADA ? motivo : null;
        this.fechaRespuesta = fecha;
        registrarEvento(new SimulacionRespondidaEvent(solicitudId, respuesta, this.motivoRechazo, fecha));
    }

    public Long getId() {
        return id;
    }

    public String getSolicitudId() {
        return solicitudId;
    }

    public String getPropietarioId() {
        return propietarioId;
    }

    public String getInquilinoId() {
        return inquilinoId;
    }

    public String getTituloOferta() {
        return tituloOferta;
    }

    public CondicionesSimulacion getCondiciones() {
        return condiciones;
    }

    public Double getMontoGarantia() {
        return MontoMonetario.comoDouble(condiciones.montoGarantia());
    }

    public Integer getDiasGracia() {
        return condiciones.diasGracia();
    }

    public Double getRecargoDiario() {
        return MontoMonetario.comoDouble(condiciones.recargoDiario());
    }

    public Double getLimiteReparacion() {
        return MontoMonetario.comoDouble(condiciones.limiteReparacion());
    }

    public Integer getDiasAviso() {
        return condiciones.diasAviso();
    }

    public Double getPenalidadSalida() {
        return MontoMonetario.comoDouble(condiciones.penalidadSalida());
    }

    public Integer getPlazoRespuesta() {
        return condiciones.plazoRespuesta();
    }

    public String getViaResolucion() {
        return condiciones.viaResolucion();
    }

    public EstadoSimulacion getEstadoEnum() {
        return estado;
    }

    public String getEstado() {
        return estado.name();
    }

    public String getMotivoRechazo() {
        return motivoRechazo;
    }

    public LocalDateTime getFechaDefinida() {
        return fechaDefinida;
    }

    public LocalDateTime getFechaRespuesta() {
        return fechaRespuesta;
    }
}
