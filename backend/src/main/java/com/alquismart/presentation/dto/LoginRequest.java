package com.alquismart.presentation.dto;

import com.alquismart.application.command.LoginCommand;

public record LoginRequest(String correo, String password) {
    public LoginCommand toCommand() {
        return new LoginCommand(correo, password);
    }
}
