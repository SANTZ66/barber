package com.usco.barber.service;

import com.usco.barber.model.*;
import java.math.BigDecimal;
import java.util.Optional;

public interface PagoService {
    Pago registrarPago(Long ordenId, String referenciaPago, BigDecimal monto,
                       EstadoPago estado, String metodoPago, String detalleTransaccion);
    Optional<Pago> obtenerPagoPorId(Long id);
    Optional<Pago> obtenerPagoPorOrden(Long ordenId);
    Optional<Pago> obtenerPagoPorReferencia(String referenciaPago);
    void actualizarEstadoPago(Long pagoId, EstadoPago estado);
}