package com.alquismart.domain.vo;

import com.alquismart.domain.exception.ReglaNegocioException;

public record CorreoElectronico(String valor) {

    public CorreoElectronico {
        if (valor == null || valor.isBlank()) {
            throw new ReglaNegocioException("El correo electrónico es obligatorio.");
        }
        String normalizado = valor.trim().toLowerCase();
        int arroba = normalizado.indexOf('@');
        if (arroba <= 0 || arroba == normalizado.length() - 1) {
            throw new ReglaNegocioException("El formato del correo electrónico no es válido.");
        }
        valor = normalizado;
    }

    public static CorreoElectronico of(String valor) {
        return new CorreoElectronico(valor);
    }

    public static CorreoElectronico ofNullable(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return new CorreoElectronico(valor);
    }

    public static String valorComoTexto(CorreoElectronico correo) {
        return correo == null ? null : correo.valor();
    }
}
