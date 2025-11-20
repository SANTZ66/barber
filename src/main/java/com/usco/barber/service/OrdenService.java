package com.usco.barber.service;

import com.usco.barber.model.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

/**
 * Interfaz de servicio para la gestión de órdenes
 */
public interface OrdenService {

    /**
     * Crea una orden desde el carrito del cliente con una cita existente
     */
    Orden crearOrdenDesdeCarrito(Usuario cliente, Long citaId);

    /**
     * Crea una orden con una nueva cita programada
     */
    Orden crearOrdenConCita(Usuario cliente, Long barberoId, LocalDate fecha, LocalTime hora);

    /**
     * Obtiene todas las órdenes de un cliente específico
     */
    List<Orden> obtenerOrdenesPorCliente(Usuario cliente);

    /**
     * Busca una orden por su ID
     */
    Optional<Orden> obtenerOrdenPorId(Long id);

    /**
     * Busca una orden por su número único
     */
    Optional<Orden> obtenerOrdenPorNumero(String numeroOrden);

    /**
     * Obtiene una orden con su información de pago asociada
     */
    Optional<Orden> obtenerOrdenConPago(Long ordenId);

    /**
     * Actualiza el estado de una orden
     */
    void actualizarEstadoOrden(Long ordenId, EstadoOrden estado);

    /**
     * Cancela una orden y su cita asociada
     */
    void cancelarOrden(Long ordenId);

    /**
     * Calcula la duración total en minutos de una orden
     */
    int calcularDuracionTotalOrden(Orden orden);

    /**
     * Calcula la duración total en minutos de un carrito
     */
    int calcularDuracionTotalCarrito(Carrito carrito);

    /**
     * Obtiene órdenes por cita y estados
     */
    List<Orden> obtenerOrdenesPorCita(Cita cita, List<EstadoOrden> estados);

    /**
     * Obtiene todas las órdenes
     */
    List<Orden> obtenerTodasLasOrdenes();

    /**
     * Cuenta todas las órdenes en el sistema
     */
    long contarTodasLasOrdenes();

    /**
     * Cuenta las órdenes realizadas hoy
     */
    long contarOrdenesHoy();

        /**
         * Obtiene órdenes con citas programadas para una fecha específica
         */
        List<Orden> obtenerOrdenesPorFechaCita(LocalDate fecha);

        /**
         * Obtiene órdenes creadas en un rango de fechas
         */
        List<Orden> obtenerOrdenesPorRangoFechaCreacion(LocalDateTime fechaInicio, LocalDateTime fechaFin);

    /**
     * Busca órdenes por número de orden
     */
    List<Orden> buscarPorNumeroOrden(String numeroOrden);

}

