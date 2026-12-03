package com.alquismart.domain.model;

import com.alquismart.domain.exception.ReglaNegocioException;
import com.alquismart.domain.vo.CorreoElectronico;

public class Usuario extends AggregateRoot {

    private final Long id;
    private final String nombre;
    private final String apellido;
    private final String dni;
    private final CorreoElectronico correo;
    private final String telefono;
    private String password;
    private final RolUsuario rol;

    private Usuario(Long id, String nombre, String apellido, String dni,
                    CorreoElectronico correo, String telefono, String password, RolUsuario rol) {
        if (nombre == null || nombre.isBlank()
                || apellido == null || apellido.isBlank()
                || correo == null
                || password == null || password.isBlank()) {
            throw new ReglaNegocioException("Nombre, apellido, correo y contraseña son obligatorios.");
        }
        this.id = id;
        this.nombre = nombre.trim();
        this.apellido = apellido.trim();
        this.dni = dni != null ? dni.trim() : null;
        this.correo = correo;
        this.telefono = telefono != null ? telefono.trim() : null;
        this.password = password;
        this.rol = rol != null ? rol : RolUsuario.USUARIO;
    }

    public static Usuario registrar(String nombre, String apellido, String dni, String correo,
                                    String telefono, String passwordHash) {
        if (passwordHash == null || passwordHash.isBlank()) {
            throw new ReglaNegocioException("Nombre, apellido, correo y contraseña son obligatorios.");
        }
        return new Usuario(
                null,
                nombre,
                apellido,
                dni,
                CorreoElectronico.of(correo),
                telefono,
                passwordHash,
                RolUsuario.USUARIO
        );
    }

    public static Usuario reconstruir(Long id, String nombre, String apellido, String dni,
                                      String correo, String telefono, String password, String rol) {
        return new Usuario(
                id,
                nombre,
                apellido,
                dni,
                CorreoElectronico.of(correo),
                telefono,
                password,
                RolUsuario.desdeTextoODefecto(rol)
        );
    }

    public boolean tienePasswordHasheado() {
        return password != null && password.startsWith("$2");
    }

    public void migrarPasswordAHash(String nuevoPasswordHash) {
        if (nuevoPasswordHash == null || nuevoPasswordHash.isBlank()) {
            throw new ReglaNegocioException("El hash de contraseña no puede estar vacío.");
        }
        this.password = nuevoPasswordHash;
    }

    public String nombreCompleto() {
        return (nombre + " " + (apellido == null ? "" : apellido)).trim();
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getApellido() {
        return apellido;
    }

    public String getDni() {
        return dni;
    }

    public CorreoElectronico getCorreo() {
        return correo;
    }

    public String getCorreoTexto() {
        return correo.valor();
    }

    public String getTelefono() {
        return telefono;
    }

    public String getPassword() {
        return password;
    }

    public RolUsuario getRol() {
        return rol;
    }

    public String getRolTexto() {
        return rol.name();
    }
}
