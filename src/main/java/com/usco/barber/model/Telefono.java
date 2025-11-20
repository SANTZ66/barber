package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "telefonos")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Números telefónicos asociados a un usuario")
public class Telefono {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del teléfono",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false, length = 20)
    @Schema(description = "Número telefónico",
            example = "3001234567",
            requiredMode = Schema.RequiredMode.REQUIRED,
            maxLength = 20)
    private String numero;

    @Column(length = 50)
    @Schema(description = "Tipo de teléfono",
            example = "MOVIL",
            allowableValues = {"MOVIL", "FIJO", "TRABAJO", "CASA", "OTRO"})
    private String tipo;

    @Column(nullable = false)
    @Schema(description = "Indica si es el número principal de contacto",
            example = "true",
            defaultValue = "false")
    private boolean principal = false;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    @Schema(description = "Usuario propietario del teléfono",
            implementation = Usuario.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Usuario usuario;

    /**
     * Constructor conveniente para crear teléfonos
     */
    public Telefono(String numero, String tipo, boolean principal) {
        this.numero = numero;
        this.tipo = tipo;
        this.principal = principal;
    }
}
