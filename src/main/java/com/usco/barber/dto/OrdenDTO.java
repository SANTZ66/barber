package com.usco.barber.dto;

import com.usco.barber.model.EstadoOrden;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrdenDTO {
    private Long id;
    private String numeroOrden;
    private Long clienteId;
    private String nombreCliente;
    private Long barberoId;
    private String nombreBarbero;
    private Long citaId;
    private LocalDateTime fechaCreacion;
    private BigDecimal total;
    private EstadoOrden estado;
    private List<OrdenItemDTO> items = new ArrayList<>();
}