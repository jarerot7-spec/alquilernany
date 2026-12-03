package com.alquismart.domain.vo;

import com.alquismart.domain.exception.ReglaNegocioException;

public record CondicionesSimulacion(
        MontoMonetario montoGarantia,
        Integer diasGracia,
        MontoMonetario recargoDiario,
        MontoMonetario limiteReparacion,
        Integer diasAviso,
        MontoMonetario penalidadSalida,
        Integer plazoRespuesta,
        String viaResolucion
) {
    public CondicionesSimulacion {
        validarEnteroNoNegativo(diasGracia, "días de gracia");
        validarEnteroNoNegativo(diasAviso, "días de aviso");
        validarEnteroNoNegativo(plazoRespuesta, "plazo de respuesta");
        viaResolucion = (viaResolucion != null && !viaResolucion.isBlank()) ? viaResolucion.trim() : viaResolucion;
    }

    public static CondicionesSimulacion crear(
            Double montoGarantia,
            Integer diasGracia,
            Double recargoDiario,
            Double limiteReparacion,
            Integer diasAviso,
            Double penalidadSalida,
            Integer plazoRespuesta,
            String viaResolucion
    ) {
        return new CondicionesSimulacion(
                MontoMonetario.ofNullable(montoGarantia, "monto de garantía"),
                diasGracia,
                MontoMonetario.ofNullable(recargoDiario, "recargo diario"),
                MontoMonetario.ofNullable(limiteReparacion, "límite de reparación"),
                diasAviso,
                MontoMonetario.ofNullable(penalidadSalida, "penalidad de salida"),
                plazoRespuesta,
                viaResolucion
        );
    }

    private static void validarEnteroNoNegativo(Integer valor, String campo) {
        if (valor != null && valor < 0) {
            throw new ReglaNegocioException("El campo " + campo + " no puede ser negativo.");
        }
    }
}
