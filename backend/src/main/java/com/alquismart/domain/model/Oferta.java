package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.CorreoElectronico;
import com.alquismart.domain.vo.MontoMonetario;

import java.time.LocalDateTime;

public class Oferta extends AggregateRoot {

    private final Long id;
    private final String propietarioId;
    private final CorreoElectronico propietarioCorreo;
    private final String tipo;
    private final String titulo;
    private final String ubicacion;
    private final String direccion;
    private final String descripcion;
    private final MontoMonetario precio;
    private final MontoMonetario garantia;
    private final MontoMonetario mantenimiento;
    private final Integer dormitorios;
    private final Integer banos;
    private final Double area;
    private final String telefono;
    private final String foto;
    private final LocalDateTime fechaPublicacion;

    private Oferta(Long id, String propietarioId, CorreoElectronico propietarioCorreo, String tipo,
                   String titulo, String ubicacion, String direccion, String descripcion,
                   MontoMonetario precio, MontoMonetario garantia, MontoMonetario mantenimiento,
                   Integer dormitorios, Integer banos, Double area, String telefono, String foto,
                   LocalDateTime fechaPublicacion) {
        if (tipo == null || tipo.isBlank() || titulo == null || titulo.isBlank() || precio == null) {
            throw new ReglaNegocioException("Tipo, título y precio son obligatorios para publicar una oferta.");
        }
        if (dormitorios != null && dormitorios < 0) {
            throw new ReglaNegocioException("El número de dormitorios no puede ser negativo.");
        }
        if (banos != null && banos < 0) {
            throw new ReglaNegocioException("El número de baños no puede ser negativo.");
        }
        if (area != null && area < 0) {
            throw new ReglaNegocioException("El área del inmueble no puede ser negativa.");
        }
        this.id = id;
        this.propietarioId = propietarioId;
        this.propietarioCorreo = propietarioCorreo;
        this.tipo = tipo.trim();
        this.titulo = titulo.trim();
        this.ubicacion = ubicacion;
        this.direccion = direccion;
        this.descripcion = descripcion;
        this.precio = precio;
        this.garantia = garantia;
        this.mantenimiento = mantenimiento;
        this.dormitorios = dormitorios;
        this.banos = banos;
        this.area = area;
        this.telefono = telefono;
        this.foto = foto;
        this.fechaPublicacion = fechaPublicacion;
    }

    public static Oferta publicar(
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
            LocalDateTime fechaPublicacionSolicitada,
            LocalDateTime fechaActual
    ) {
        LocalDateTime fechaEfectiva = fechaPublicacionSolicitada != null ? fechaPublicacionSolicitada : fechaActual;
        return new Oferta(
                null,
                propietarioId,
                CorreoElectronico.ofNullable(propietarioCorreo),
                tipo,
                titulo,
                ubicacion,
                direccion,
                descripcion,
                MontoMonetario.of(precio, "precio de la oferta"),
                MontoMonetario.ofNullable(garantia, "garantía"),
                MontoMonetario.ofNullable(mantenimiento, "mantenimiento"),
                dormitorios,
                banos,
                area,
                telefono,
                foto,
                fechaEfectiva
        );
    }

    public static Oferta reconstruir(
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
        return new Oferta(
                id,
                propietarioId,
                CorreoElectronico.ofNullable(propietarioCorreo),
                tipo,
                titulo,
                ubicacion,
                direccion,
                descripcion,
                MontoMonetario.of(precio, "precio de la oferta"),
                MontoMonetario.ofNullable(garantia, "garantía"),
                MontoMonetario.ofNullable(mantenimiento, "mantenimiento"),
                dormitorios,
                banos,
                area,
                telefono,
                foto,
                fechaPublicacion
        );
    }

    public Long getId() {
        return id;
    }

    public String getPropietarioId() {
        return propietarioId;
    }

    public String getPropietarioCorreo() {
        return CorreoElectronico.valorComoTexto(propietarioCorreo);
    }

    public String getTipo() {
        return tipo;
    }

    public String getTitulo() {
        return titulo;
    }

    public String getUbicacion() {
        return ubicacion;
    }

    public String getDireccion() {
        return direccion;
    }

    public String getDescripcion() {
        return descripcion;
    }

    public Double getPrecio() {
        return MontoMonetario.comoDouble(precio);
    }

    public Double getGarantia() {
        return MontoMonetario.comoDouble(garantia);
    }

    public Double getMantenimiento() {
        return MontoMonetario.comoDouble(mantenimiento);
    }

    public Integer getDormitorios() {
        return dormitorios;
    }

    public Integer getBanos() {
        return banos;
    }

    public Double getArea() {
        return area;
    }

    public String getTelefono() {
        return telefono;
    }

    public String getFoto() {
        return foto;
    }

    public LocalDateTime getFechaPublicacion() {
        return fechaPublicacion;
    }
}
