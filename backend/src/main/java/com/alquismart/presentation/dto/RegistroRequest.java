package com.alquismart.presentation.dto;

import com.alquismart.application.command.RegistrarUsuarioCommand;

public record RegistroRequest(
        String nombre,
        String apellido,
        String dni,
        String correo,
        String telefono,
        String password
) {
    public RegistrarUsuarioCommand toCommand() {
        return new RegistrarUsuarioCommand(nombre, apellido, dni, correo, telefono, password);
    }
}
