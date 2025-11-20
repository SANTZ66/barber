// CarritoItemDTO
package com.usco.barber.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarritoItemDTO {
    private Long id;
    private Long servicioId;
    private String nombreServicio;
    private BigDecimal precioUnitario;
    private Integer cantidad;
    private BigDecimal subtotal;
}