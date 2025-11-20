package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "roles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Roles de usuario en el sistema de barbería")
public class Rol {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del rol",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false, unique = true)
    @Schema(description = "Nombre único del rol",
            example = "ROLE_CLIENTE",
            requiredMode = Schema.RequiredMode.REQUIRED,
            allowableValues = {"ROLE_ADMIN", "ROLE_BARBERO", "ROLE_CLIENTE"})
    private String nombre;

    @Column
    @Schema(description = "Descripción detallada del rol y sus permisos",
            example = "Usuario cliente que puede agendar citas y solicitar servicios")
    private String descripcion;

    /**
     * Constructor conveniente para crear roles solo con nombre
     */
    public Rol(String nombre) {
        this.nombre = nombre;
    }

    /**
     * Constructor conveniente para crear roles con nombre y descripción
     */
    public Rol(String nombre, String descripcion) {
        this.nombre = nombre;
        this.descripcion = descripcion;
    }
}
