// Modelo para Orden/Pedido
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
@Table(name = "ordenes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Orden de servicios que agrupa los servicios solicitados por un cliente")
public class Orden {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único de la orden",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false, unique = true)
    @Schema(description = "Número único de la orden generado automáticamente",
            example = "ORD-2024-001",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String numeroOrden;

    @ManyToOne
    @JoinColumn(name = "cliente_id", nullable = false)
    @Schema(description = "Cliente que realizó la orden",
            implementation = Usuario.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Usuario cliente;

    @ManyToOne
    @JoinColumn(name = "barbero_id")
    @Schema(description = "Barbero asignado para realizar los servicios",
            implementation = Usuario.class)
    private Usuario barbero;

    @OneToOne
    @JoinColumn(name = "cita_id")
    @Schema(description = "Cita asociada a esta orden (si aplica)",
            implementation = Cita.class)
    private Cita cita;

    @Column(nullable = false)
    @Schema(description = "Fecha y hora de creación de la orden",
            example = "2024-01-15T10:30:00",
            accessMode = Schema.AccessMode.READ_ONLY)
    private LocalDateTime fechaCreacion = LocalDateTime.now();

    @Column(nullable = false)
    @Schema(description = "Total a pagar por todos los servicios",
            example = "75000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal total;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Schema(description = "Estado actual de la orden",
            implementation = EstadoOrden.class,
            defaultValue = "PENDIENTE")
    private EstadoOrden estado = EstadoOrden.PENDIENTE;

    @OneToMany(mappedBy = "orden", cascade = CascadeType.ALL, orphanRemoval = true)
    @Schema(description = "Lista de servicios incluidos en la orden",
            accessMode = Schema.AccessMode.READ_ONLY)
    private List<OrdenItem> items = new ArrayList<>();

    @OneToOne(mappedBy = "orden", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @Schema(description = "Información del pago asociado a esta orden",
            implementation = Pago.class,
            accessMode = Schema.AccessMode.READ_ONLY)
    private Pago pago;

    /**
     * Método helper para añadir item a la orden
     */
    public void addItem(OrdenItem item) {
        items.add(item);
        item.setOrden(this);
    }

    /**
     * Método helper para eliminar item de la orden
     */
    public void removeItem(OrdenItem item) {
        items.remove(item);
        item.setOrden(null);
    }

    /**
     * Método helper para establecer pago bidireccional
     */
    public void setPago(Pago pago) {
        this.pago = pago;
        if (pago != null) {
            pago.setOrden(this);
        }
    }
}
