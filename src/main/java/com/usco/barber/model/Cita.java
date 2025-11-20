package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "citas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Entidad que representa una cita programada en la barbería")
public class Cita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único de la cita",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false)
    @Schema(description = "Fecha programada para la cita",
            example = "2024-01-15",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalDate fecha;

    @Column(nullable = false)
    @Schema(description = "Hora programada para la cita",
            example = "10:30:00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private LocalTime hora;

    @ManyToOne
    @JoinColumn(name = "estado_id", nullable = false)
    @Schema(description = "Estado actual de la cita",
            implementation = EstadoCita.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private EstadoCita estado;

    @ManyToOne
    @JoinColumn(name = "cliente_id", nullable = false)
    @Schema(description = "Cliente que solicita la cita",
            implementation = Usuario.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Usuario cliente;

    @ManyToOne
    @JoinColumn(name = "barbero_id")
    @Schema(description = "Barbero asignado a la cita (opcional hasta confirmación)",
            implementation = Usuario.class)
    private Usuario barbero;

    @OneToOne(mappedBy = "cita")
    @Schema(description = "Orden de servicios asociada a esta cita",
            implementation = Orden.class,
            accessMode = Schema.AccessMode.READ_ONLY)
    private Orden orden;

    @Transient
    @Schema(description = "Nombre del estado de la cita para compatibilidad",
            example = "CONFIRMADA",
            accessMode = Schema.AccessMode.READ_ONLY)
    public String getEstadoNombre() {
        return estado != null ? estado.getNombre() : null;
    }
}
