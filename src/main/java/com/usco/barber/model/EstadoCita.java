package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "estados_cita")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Estados posibles de una cita en el sistema de barbería")
public class EstadoCita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del estado",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false, unique = true)
    @Schema(description = "Nombre único del estado de la cita",
            example = "CONFIRMADA",
            requiredMode = Schema.RequiredMode.REQUIRED,
            allowableValues = {"PENDIENTE", "CONFIRMADA", "EN_PROCESO", "COMPLETADA", "CANCELADA", "NO_ASISTIO"})
    private String nombre;

    @Column
    @Schema(description = "Descripción detallada del estado",
            example = "La cita ha sido confirmada y está programada")
    private String descripcion;

    // Constructor conveniente para crear estados solo con nombre
    public EstadoCita(String nombre) {
        this.nombre = nombre;
    }

    // Constructor conveniente para crear estados con nombre y descripción
    public EstadoCita(String nombre, String descripcion) {
        this.nombre = nombre;
        this.descripcion = descripcion;
    }
}
