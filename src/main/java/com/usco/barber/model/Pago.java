package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "pagos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Información del pago realizado para una orden de servicios")
public class Pago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del pago",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "orden_id", nullable = false)
    @Schema(description = "Orden asociada a este pago",
            implementation = Orden.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Orden orden;

    @Column(nullable = false)
    @Schema(description = "Referencia única del pago generada por el sistema de pagos",
            example = "PAY-2024-001-ABC123",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String referenciaPago;

    @Column(nullable = false)
    @Schema(description = "Monto total pagado",
            example = "75000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal monto;

    @Column(nullable = false)
    @Schema(description = "Fecha y hora en que se procesó el pago",
            example = "2024-01-15T11:00:00",
            accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaPago = LocalDateTime.now();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Schema(description = "Estado actual del pago",
            implementation = EstadoPago.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private EstadoPago estado;

    @Schema(description = "Método de pago utilizado",
            example = "TARJETA_CREDITO",
            allowableValues = {"EFECTIVO", "TARJETA_CREDITO", "TARJETA_DEBITO", "TRANSFERENCIA", "PSE", "NEQUI", "DAVIPLATA"})
    private String metodoPago;

    @Schema(description = "Detalles adicionales de la transacción proporcionados por el procesador",
            example = "Transacción aprobada - Código: 00")
    private String detalleTransaccion;
}
