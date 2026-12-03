package com.alquismart.domain.model;

import com.alquismart.domain.event.ContratoCelebradoEvent;
import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.MontoMonetario;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class Contrato extends AggregateRoot {

    private final Long id;
    private final String solicitudId;
    private String propietarioId;
    private String propietarioNombre;
    private String inquilinoId;
    private String inquilinoNombre;
    private Long inquilinoUsuarioId;
    private String tituloOferta;
    private String descripcion;
    private MontoMonetario rentaMensual;
    private MontoMonetario monto;
    private EstadoContrato estado;
    private LocalDate fechaInicio;
    private LocalDate fechaFin;
    private LocalDateTime fechaAceptacion;
    private String contenido;

    private Contrato(Long id, String solicitudId, String propietarioId, String propietarioNombre,
                     String inquilinoId, String inquilinoNombre, Long inquilinoUsuarioId,
                     String tituloOferta, String descripcion, MontoMonetario rentaMensual,
                     MontoMonetario monto, EstadoContrato estado, LocalDate fechaInicio,
                     LocalDate fechaFin, LocalDateTime fechaAceptacion, String contenido) {
        if (solicitudId == null || solicitudId.isBlank()) {
            throw new ReglaNegocioException("El identificador de solicitud es obligatorio para celebrar un contrato.");
        }
        this.id = id;
        this.solicitudId = solicitudId.trim();
        this.propietarioId = propietarioId;
        this.propietarioNombre = propietarioNombre != null ? propietarioNombre : "";
        this.inquilinoId = inquilinoId;
        this.inquilinoNombre = inquilinoNombre != null ? inquilinoNombre : "";
        this.inquilinoUsuarioId = inquilinoUsuarioId;
        this.tituloOferta = tituloOferta;
        this.descripcion = descripcion;
        this.rentaMensual = rentaMensual;
        this.monto = monto;
        this.estado = estado != null ? estado : EstadoContrato.ACEPTADO;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;
        this.fechaAceptacion = fechaAceptacion;
        this.contenido = normalizarPartesEnContenido(contenido, this.propietarioNombre, this.inquilinoNombre);
    }

    public static Contrato celebrar(
            String solicitudId,
            String propietarioId,
            String propietarioNombre,
            String inquilinoId,
            String inquilinoNombre,
            Long inquilinoUsuarioId,
            String tituloOferta,
            Double rentaMensual,
            String estadoTexto,
            LocalDateTime fechaAceptacionSolicitada,
            String contenido,
            LocalDateTime ahora
    ) {
        LocalDateTime fechaAceptacionEfectiva = fechaAceptacionSolicitada != null ? fechaAceptacionSolicitada : ahora;
        LocalDate inicio = ahora.toLocalDate();
        MontoMonetario renta = MontoMonetario.ofNullable(rentaMensual, "renta mensual");
        Contrato contrato = new Contrato(
                null,
                solicitudId,
                propietarioId,
                propietarioNombre,
                inquilinoId,
                inquilinoNombre,
                inquilinoUsuarioId,
                tituloOferta,
                tituloOferta,
                renta,
                renta,
                EstadoContrato.desdeTextoODefecto(estadoTexto),
                inicio,
                inicio.plusYears(1),
                fechaAceptacionEfectiva,
                contenido
        );
        contrato.registrarEvento(new ContratoCelebradoEvent(
                null, contrato.solicitudId, propietarioId, inquilinoId, fechaAceptacionEfectiva
        ));
        return contrato;
    }

    public void actualizarAcuerdo(
            String propietarioId,
            String propietarioNombre,
            String inquilinoId,
            String inquilinoNombre,
            Long inquilinoUsuarioId,
            String tituloOferta,
            Double rentaMensual,
            String estadoTexto,
            LocalDateTime fechaAceptacionSolicitada,
            String contenido,
            LocalDateTime ahora
    ) {
        MontoMonetario renta = MontoMonetario.ofNullable(rentaMensual, "renta mensual");
        LocalDate inicio = ahora.toLocalDate();
        this.propietarioId = propietarioId;
        this.propietarioNombre = propietarioNombre != null ? propietarioNombre : "";
        this.inquilinoId = inquilinoId;
        this.inquilinoNombre = inquilinoNombre != null ? inquilinoNombre : "";
        this.inquilinoUsuarioId = inquilinoUsuarioId;
        this.tituloOferta = tituloOferta;
        this.descripcion = tituloOferta;
        this.rentaMensual = renta;
        this.monto = renta;
        this.estado = EstadoContrato.desdeTextoODefecto(estadoTexto);
        this.fechaAceptacion = fechaAceptacionSolicitada != null ? fechaAceptacionSolicitada : ahora;
        this.fechaInicio = inicio;
        this.fechaFin = inicio.plusYears(1);
        this.contenido = normalizarPartesEnContenido(contenido, this.propietarioNombre, this.inquilinoNombre);
        registrarEvento(new ContratoCelebradoEvent(
                this.id, this.solicitudId, propietarioId, inquilinoId, this.fechaAceptacion
        ));
    }

    public static Contrato reconstruir(
            Long id,
            String solicitudId,
            String propietarioId,
            String propietarioNombre,
            String inquilinoId,
            String inquilinoNombre,
            Long inquilinoUsuarioId,
            String tituloOferta,
            String descripcion,
            Double rentaMensual,
            Double monto,
            String estado,
            LocalDate fechaInicio,
            LocalDate fechaFin,
            LocalDateTime fechaAceptacion,
            String contenido
    ) {
        return new Contrato(
                id,
                solicitudId,
                propietarioId,
                propietarioNombre,
                inquilinoId,
                inquilinoNombre,
                inquilinoUsuarioId,
                tituloOferta,
                descripcion,
                MontoMonetario.ofNullable(rentaMensual, "renta mensual"),
                MontoMonetario.ofNullable(monto, "monto"),
                EstadoContrato.desdeTextoODefecto(estado),
                fechaInicio,
                fechaFin,
                fechaAceptacion,
                contenido
        );
    }

    private static String normalizarPartesEnContenido(String contenido, String propietarioNombre, String inquilinoNombre) {
        if (contenido == null) {
            return null;
        }
        return contenido
                .replaceFirst("(?m)^Propietario:.*$", "Propietario: " + propietarioNombre)
                .replaceFirst("(?m)^Inquilino:.*$", "Inquilino: " + inquilinoNombre);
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

    public String getPropietarioNombre() {
        return propietarioNombre;
    }

    public String getInquilinoId() {
        return inquilinoId;
    }

    public String getInquilinoNombre() {
        return inquilinoNombre;
    }

    public Long getInquilinoUsuarioId() {
        return inquilinoUsuarioId;
    }

    public String getTituloOferta() {
        return tituloOferta;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public Double getRentaMensual() {
        return MontoMonetario.comoDouble(rentaMensual);
    }

    public Double getMonto() {
        return MontoMonetario.comoDouble(monto);
    }

    public EstadoContrato getEstadoEnum() {
        return estado;
    }

    public String getEstado() {
        return estado.name();
    }

    public LocalDate getFechaInicio() {
        return fechaInicio;
    }

    public LocalDate getFechaFin() {
        return fechaFin;
    }

    public LocalDateTime getFechaAceptacion() {
        return fechaAceptacion;
    }

    public String getContenido() {
        return contenido;
    }
}
