package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Estados posibles de una orden de servicios",
        enumAsRef = true)
public enum EstadoOrden {

    @Schema(description = "Orden creada pero pendiente de pago")
    PENDIENTE,

    @Schema(description = "Orden pagada y confirmada")
    PAGADA,

    @Schema(description = "Orden completada - servicios realizados")
    COMPLETADA,

    @Schema(description = "Orden cancelada por el cliente o barbería")
    CANCELADA
}
