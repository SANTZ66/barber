package com.usco.barber.service;

import com.usco.barber.model.*;
import com.usco.barber.repository.OrdenRepository;
import com.usco.barber.repository.PagoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class PagoServiceImpl implements PagoService {

    @Autowired
    private PagoRepository pagoRepository;

    @Autowired
    private OrdenRepository ordenRepository;

    @Autowired
    private OrdenService ordenService;

    @Override
    @Transactional
    public Pago registrarPago(Long ordenId, String referenciaPago, BigDecimal monto,
                              EstadoPago estado, String metodoPago, String detalleTransaccion) {

        Orden orden = ordenRepository.findById(ordenId)
                .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

        // Verificar que no exista un pago para esta orden
        if (pagoRepository.findByOrden(orden).isPresent()) {
            throw new IllegalStateException("Ya existe un pago registrado para esta orden");
        }

        // Verificar que el monto coincida con el total de la orden
        if (monto.compareTo(orden.getTotal()) != 0) {
            throw new IllegalArgumentException("El monto del pago no coincide con el total de la orden");
        }

        // Crear y guardar el pago
        Pago pago = new Pago();
        pago.setOrden(orden);
        pago.setReferenciaPago(referenciaPago);
        pago.setMonto(monto);
        pago.setFechaPago(LocalDateTime.now());
        pago.setEstado(estado);
        pago.setMetodoPago(metodoPago);
        pago.setDetalleTransaccion(detalleTransaccion);

        Pago pagoGuardado = pagoRepository.save(pago);

        // Si el pago está aprobado, actualizar el estado de la orden
        if (estado == EstadoPago.APROBADO) {
            ordenService.actualizarEstadoOrden(ordenId, EstadoOrden.PAGADA);
        }

        return pagoGuardado;
    }

    @Override
    public Optional<Pago> obtenerPagoPorId(Long id) {
        return pagoRepository.findById(id);
    }

    @Override
    public Optional<Pago> obtenerPagoPorOrden(Long ordenId) {
        return ordenRepository.findById(ordenId)
                .flatMap(pagoRepository::findByOrden);
    }

    @Override
    public Optional<Pago> obtenerPagoPorReferencia(String referenciaPago) {
        return pagoRepository.findByReferenciaPago(referenciaPago);
    }

    @Override
    @Transactional
    public void actualizarEstadoPago(Long pagoId, EstadoPago estado) {
        pagoRepository.findById(pagoId).ifPresent(pago -> {
            pago.setEstado(estado);
            pagoRepository.save(pago);

            // Si el pago está aprobado, actualizar el estado de la orden
            if (estado == EstadoPago.APROBADO) {
                ordenService.actualizarEstadoOrden(pago.getOrden().getId(), EstadoOrden.PAGADA);
            } else if (estado == EstadoPago.RECHAZADO) {
                // Opcional: manejar el caso de pago rechazado
            }
        });
    }
}