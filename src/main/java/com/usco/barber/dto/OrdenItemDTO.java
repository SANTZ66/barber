// OrdenItemDTO
package com.usco.barber.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdenItemDTO {
    private Long id;
    private Long servicioId;
    private String nombreServicio;
    private Integer cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal subtotal;
}