// Modelo para Servicio
package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Entity
@Table(name = "servicios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Servicios ofrecidos por la barbería")
public class Servicio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del servicio",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false)
    @Schema(description = "Nombre del servicio",
            example = "Corte Clásico",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String nombre;

    @Column(length = 1000)
    @Schema(description = "Descripción detallada del servicio",
            example = "Corte de cabello tradicional con tijera y máquina, incluye lavado")
    private String descripcion;

    @Column(nullable = false)
    @Schema(description = "Precio del servicio en pesos colombianos",
            example = "25000.00",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private BigDecimal precio;

    @Column(nullable = false)
    @Schema(description = "Duración estimada del servicio en minutos",
            example = "30",
            minimum = "1",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Integer duracionMinutos;

    @Column(nullable = false)
    @Schema(description = "Indica si el servicio está disponible para solicitar",
            example = "true",
            defaultValue = "true")
    private boolean activo = true;

    @Schema(description = "Categoría del servicio para organización",
            example = "CORTE",
            allowableValues = {"CORTE", "BARBA", "COMBO", "TRATAMIENTO", "OTROS"})
    private String categoria;

    @Schema(description = "URL de la imagen representativa del servicio",
            example = "/images/servicios/corte-clasico.jpg")
    private String imagenUrl;
}
