package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Estados posibles de un pago en el sistema",
        enumAsRef = true)
public enum EstadoPago {

    @Schema(description = "Pago iniciado pero pendiente de confirmación")
    PENDIENTE,

    @Schema(description = "Pago procesado y aprobado exitosamente")
    APROBADO,

    @Schema(description = "Pago rechazado por el procesador")
    RECHAZADO,

    @Schema(description = "Pago reembolsado al cliente")
    REEMBOLSADO
}
