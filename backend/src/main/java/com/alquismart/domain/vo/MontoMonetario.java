package com.alquismart.domain.vo;

import com.alquismart.domain.exception.ReglaNegocioException;

import java.math.BigDecimal;

public record MontoMonetario(BigDecimal valor) {

    public MontoMonetario {
        if (valor == null) {
            throw new ReglaNegocioException("El monto monetario es obligatorio.");
        }
        if (valor.compareTo(BigDecimal.ZERO) < 0) {
            throw new ReglaNegocioException("El monto monetario no puede ser negativo.");
        }
    }

    public static MontoMonetario of(Double valor, String nombreCampo) {
        if (valor == null) {
            throw new ReglaNegocioException("El campo " + nombreCampo + " es obligatorio.");
        }
        if (valor < 0) {
            throw new ReglaNegocioException("El campo " + nombreCampo + " no puede ser negativo.");
        }
        return new MontoMonetario(BigDecimal.valueOf(valor));
    }

    public static MontoMonetario ofNullable(Double valor, String nombreCampo) {
        if (valor == null) {
            return null;
        }
        return of(valor, nombreCampo);
    }

    public Double comoDouble() {
        return valor.doubleValue();
    }

    public static Double comoDouble(MontoMonetario monto) {
        return monto == null ? null : monto.comoDouble();
    }
}
