package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "orden_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Item individual dentro de una orden que representa un servicio específico")
public class OrdenItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del item de la orden",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "orden_id", nullable = false)
    @Schema(description = "Orden a la que pertenece este item",
            implementation = Orden.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Orden orden;

    @ManyToOne
    @JoinColumn(name = "servicio_id", nullable = false)
    @Schema(description = "Servicio solicitado",
            implementation = Servicio.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Servicio servicio;

    @Column(nullable = false)
    @Schema(description = "Nombre del servicio al momento de la orden (para histórico)",
            example = "Corte Clásico",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String nombreServicio;

    @Column(nullable = false)
    @Schema(description = "Cantidad del servicio solicitado",
            example = "1",
            minimum = "1",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Integer cantidad;

    @Column(nullable = false)
    @Schema(description = "Precio unitario del servicio al momento de la orden",
            example = "25000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal precioUnitario;

    @Column(nullable = false)
    @Schema(description = "Subtotal del item (cantidad × precio unitario)",
            example = "25000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal subtotal;
}
