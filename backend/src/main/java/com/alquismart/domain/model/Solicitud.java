package com.alquismart.domain.model;

import com.alquismart.domain.event.SolicitudEstadoActualizadoEvent;
import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.CorreoElectronico;
import com.alquismart.domain.vo.MontoMonetario;

import java.time.LocalDateTime;

public class Solicitud extends AggregateRoot {

    private final Long id;
    private final String clientRequestId;
    private final String ofertaId;
    private final String propietarioId;
    private final CorreoElectronico propietarioCorreo;
    private final String solicitanteId;
    private final String solicitanteNombre;
    private final CorreoElectronico solicitanteCorreo;
    private final String solicitanteTelefono;
    private final String tituloOferta;
    private final MontoMonetario precioPublicado;
    private final MontoMonetario precioPropuesto;
    private final MontoMonetario garantiaPropuesta;
    private final String fechaIngreso;
    private final String mensaje;
    private EstadoSolicitud estado;
    private final LocalDateTime fechaSolicitud;

    private Solicitud(Long id, String clientRequestId, String ofertaId, String propietarioId,
                      CorreoElectronico propietarioCorreo, String solicitanteId, String solicitanteNombre,
                      CorreoElectronico solicitanteCorreo, String solicitanteTelefono, String tituloOferta,
                      MontoMonetario precioPublicado, MontoMonetario precioPropuesto, MontoMonetario garantiaPropuesta,
                      String fechaIngreso, String mensaje, EstadoSolicitud estado, LocalDateTime fechaSolicitud) {
        this.id = id;
        this.clientRequestId = clientRequestId;
        this.ofertaId = ofertaId;
        this.propietarioId = propietarioId;
        this.propietarioCorreo = propietarioCorreo;
        this.solicitanteId = solicitanteId;
        this.solicitanteNombre = solicitanteNombre;
        this.solicitanteCorreo = solicitanteCorreo;
        this.solicitanteTelefono = solicitanteTelefono;
        this.tituloOferta = tituloOferta;
        this.precioPublicado = precioPublicado;
        this.precioPropuesto = precioPropuesto;
        this.garantiaPropuesta = garantiaPropuesta;
        this.fechaIngreso = fechaIngreso;
        this.mensaje = mensaje;
        this.estado = estado != null ? estado : EstadoSolicitud.PENDIENTE;
        this.fechaSolicitud = fechaSolicitud;
    }

    public static Solicitud registrar(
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
            String estadoInicial,
            LocalDateTime fechaSolicitudSolicitada,
            LocalDateTime fechaActual
    ) {
        if (ofertaId == null || ofertaId.isBlank()) {
            throw new ReglaNegocioException("La oferta asociada a la solicitud es obligatoria.");
        }
        LocalDateTime fechaEfectiva = fechaSolicitudSolicitada != null ? fechaSolicitudSolicitada : fechaActual;
        return new Solicitud(
                null,
                clientRequestId,
                ofertaId,
                propietarioId,
                CorreoElectronico.ofNullable(propietarioCorreo),
                solicitanteId,
                solicitanteNombre,
                CorreoElectronico.ofNullable(solicitanteCorreo),
                solicitanteTelefono,
                tituloOferta,
                MontoMonetario.ofNullable(precioPublicado, "precio publicado"),
                MontoMonetario.ofNullable(precioPropuesto, "precio propuesto"),
                MontoMonetario.ofNullable(garantiaPropuesta, "garantía propuesta"),
                fechaIngreso,
                mensaje,
                EstadoSolicitud.desdeTextoODefecto(estadoInicial),
                fechaEfectiva
        );
    }

    public static Solicitud reconstruir(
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
        return new Solicitud(
                id,
                clientRequestId,
                ofertaId,
                propietarioId,
                CorreoElectronico.ofNullable(propietarioCorreo),
                solicitanteId,
                solicitanteNombre,
                CorreoElectronico.ofNullable(solicitanteCorreo),
                solicitanteTelefono,
                tituloOferta,
                MontoMonetario.ofNullable(precioPublicado, "precio publicado"),
                MontoMonetario.ofNullable(precioPropuesto, "precio propuesto"),
                MontoMonetario.ofNullable(garantiaPropuesta, "garantía propuesta"),
                fechaIngreso,
                mensaje,
                EstadoSolicitud.desdeTextoODefecto(estado),
                fechaSolicitud
        );
    }

    public void cambiarEstado(EstadoSolicitud nuevoEstado, LocalDateTime fechaCambio) {
        if (nuevoEstado == null) {
            throw new ReglaNegocioException("El nuevo estado de la solicitud es obligatorio.");
        }
        if (!this.estado.puedeTransicionarA(nuevoEstado)) {
            throw new ReglaNegocioException(
                    "No se puede cambiar el estado de la solicitud de " + this.estado + " a " + nuevoEstado + "."
            );
        }
        EstadoSolicitud anterior = this.estado;
        this.estado = nuevoEstado;
        if (anterior != nuevoEstado) {
            registrarEvento(new SolicitudEstadoActualizadoEvent(id, anterior, nuevoEstado, fechaCambio));
        }
    }

    public Long getId() {
        return id;
    }

    public String getClientRequestId() {
        return clientRequestId;
    }

    public String getOfertaId() {
        return ofertaId;
    }

    public String getPropietarioId() {
        return propietarioId;
    }

    public String getPropietarioCorreo() {
        return CorreoElectronico.valorComoTexto(propietarioCorreo);
    }

    public String getSolicitanteId() {
        return solicitanteId;
    }

    public String getSolicitanteNombre() {
        return solicitanteNombre;
    }

    public String getSolicitanteCorreo() {
        return CorreoElectronico.valorComoTexto(solicitanteCorreo);
    }

    public String getSolicitanteTelefono() {
        return solicitanteTelefono;
    }

    public String getTituloOferta() {
        return tituloOferta;
    }

    public Double getPrecioPublicado() {
        return MontoMonetario.comoDouble(precioPublicado);
    }

    public Double getPrecioPropuesto() {
        return MontoMonetario.comoDouble(precioPropuesto);
    }

    public Double getGarantiaPropuesta() {
        return MontoMonetario.comoDouble(garantiaPropuesta);
    }

    public String getFechaIngreso() {
        return fechaIngreso;
    }

    public String getMensaje() {
        return mensaje;
    }

    public EstadoSolicitud getEstadoEnum() {
        return estado;
    }

    public String getEstado() {
        return estado.name();
    }

    public LocalDateTime getFechaSolicitud() {
        return fechaSolicitud;
    }
}
