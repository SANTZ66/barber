package com.usco.barber.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CarritoDTO {
    private Long id;
    private Long clienteId;
    private List<CarritoItemDTO> items = new ArrayList<>();
    private BigDecimal total;
    private int cantidadItems;
}