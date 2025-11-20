// Modelo para Carrito
package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "carritos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa el carrito de compras de un cliente")
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del carrito", example = "1", accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "cliente_id", nullable = false)
    @Schema(description = "Cliente propietario del carrito",
            implementation = Usuario.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Usuario cliente;

    @Column(nullable = false)
    @Schema(description = "Fecha y hora de creación del carrito",
            example = "2024-01-15T10:30:00",
            accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @OneToMany(mappedBy = "carrito", cascade = CascadeType.ALL, orphanRemoval = true)
    @Schema(description = "Lista de servicios agregados al carrito",
            implementation = CarritoItem.class)
    private List<CarritoItem> items = new ArrayList<>();

    @Transient
    @Schema(description = "Valor total del carrito calculado automáticamente",
            example = "75000.00",
            accessMode = Schema.AccessMode.READ_ONLY)
    public BigDecimal getTotal() {
        return items.stream()
                .map(CarritoItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    @Transient
    @Schema(description = "Cantidad total de servicios en el carrito",
            example = "3",
            accessMode = Schema.AccessMode.READ_ONLY)
    public int getCantidadItems() {
        return items.stream()
                .mapToInt(CarritoItem::getCantidad)
                .sum();
    }

    @Schema(description = "Método auxiliar para agregar un item al carrito")
    public void addItem(CarritoItem item) {
        items.add(item);
        item.setCarrito(this);
    }

    @Schema(description = "Método auxiliar para eliminar un item del carrito")
    public void removeItem(CarritoItem item) {
        items.remove(item);
        item.setCarrito(null);
    }
}
