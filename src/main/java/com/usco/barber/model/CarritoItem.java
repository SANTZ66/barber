// Modelo para CarritoItem
package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "carrito_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Item individual dentro del carrito de compras que representa un servicio seleccionado")
public class CarritoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del item del carrito",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "carrito_id", nullable = false)
    @Schema(description = "Carrito al que pertenece este item",
            implementation = Carrito.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Carrito carrito;

    @ManyToOne
    @JoinColumn(name = "servicio_id", nullable = false)
    @Schema(description = "Servicio de barbería seleccionado",
            implementation = Servicio.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Servicio servicio;

    @Column(nullable = false)
    @Schema(description = "Cantidad del servicio seleccionado",
            example = "2",
            minimum = "1",
            defaultValue = "1")
    private Integer cantidad = 1;

    @Column(nullable = false)
    @Schema(description = "Precio unitario del servicio al momento de agregarlo al carrito",
            example = "25000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal precioUnitario;

    @Transient
    @Schema(description = "Subtotal calculado automáticamente (cantidad × precio unitario)",
            example = "50000.00",
            accessMode = Schema.AccessMode.READ_ONLY)
    public BigDecimal getSubtotal() {
        return precioUnitario.multiply(new BigDecimal(cantidad));
    }
}
