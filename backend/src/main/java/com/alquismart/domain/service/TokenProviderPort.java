package com.alquismart.domain.service;

import com.alquismart.domain.model.Usuario;

public interface TokenProviderPort {
    String generarToken(Usuario usuario);
    String extraerCorreo(String token);
    boolean esValido(String token);
}
