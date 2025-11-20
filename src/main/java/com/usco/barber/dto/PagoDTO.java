package com.usco.barber.dto;

import com.usco.barber.model.EstadoPago;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PagoDTO {
    private Long id;
    private Long ordenId;
    private String numeroOrden;
    private String referenciaPago;
    private BigDecimal monto;
    private LocalDateTime fechaPago;
    private EstadoPago estado;
    private String metodoPago;
}