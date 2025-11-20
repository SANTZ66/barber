package com.usco.barber.service;

import com.usco.barber.model.*;
import com.usco.barber.repository.CitaRepository;
import com.usco.barber.repository.EstadoCitaRepository;
import com.usco.barber.repository.OrdenRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Implementación del servicio de órdenes
 * Gestiona la creación, actualización y cancelación de órdenes
 */
@Service
public class OrdenServiceImpl implements OrdenService {

    @Autowired
    private OrdenRepository ordenRepository;

    @Autowired
    private CarritoService carritoService;

    @Autowired
    private CitaRepository citaRepository;

    @Autowired
    private CitaService citaService;

    @Autowired
    private EstadoCitaRepository estadoCitaRepository;

    /**
     * Crea una orden desde el carrito del cliente usando una cita existente
     */
    @Override
    @Transactional
    public Orden crearOrdenDesdeCarrito(Usuario cliente, Long citaId) {
        // Obtener el carrito del cliente
        Carrito carrito = carritoService.obtenerCarritoCliente(cliente);

        if (carrito.getItems().isEmpty()) {
            throw new IllegalStateException("El carrito está vacío");
        }

        // Obtener la cita si se proporciona un ID
        Cita cita = null;
        Usuario barbero = null;
        if (citaId != null) {
            cita = citaRepository.findById(citaId)
                    .orElseThrow(() -> new IllegalArgumentException("Cita no encontrada"));

            // Verificar que la cita pertenece al cliente
            if (!cita.getCliente().getId().equals(cliente.getId())) {
                throw new IllegalArgumentException("La cita no pertenece al cliente");
            }

            // Verificar que la cita no esté ya asignada a otra orden activa
            boolean citaOcupada = ordenRepository.existsByCitaAndEstadoIn(
                    cita,
                    Arrays.asList(EstadoOrden.PENDIENTE, EstadoOrden.PAGADA)
            );

            if (citaOcupada) {
                throw new IllegalStateException("La cita seleccionada ya está asignada a otra orden");
            }

            barbero = cita.getBarbero();
        }

        return crearOrdenConDatos(cliente, barbero, cita, carrito);
    }

    /**
     * Crea una orden con una nueva cita programada
     */
    @Override
    @Transactional
    public Orden crearOrdenConCita(Usuario cliente, Long barberoId, LocalDate fecha, LocalTime hora) {
        // Obtener el carrito del cliente
        Carrito carrito = carritoService.obtenerCarritoCliente(cliente);

        if (carrito.getItems().isEmpty()) {
            throw new IllegalStateException("El carrito está vacío");
        }

        // Crear una nueva cita
        Cita cita = citaService.agendarCita(fecha, hora, cliente, barberoId);

        // Obtener el barbero de la cita
        Usuario barbero = cita.getBarbero();

        return crearOrdenConDatos(cliente, barbero, cita, carrito);
    }

    /**
     * Método auxiliar para crear una orden con los datos proporcionados
     */
    private Orden crearOrdenConDatos(Usuario cliente, Usuario barbero, Cita cita, Carrito carrito) {
        // Crear la orden
        Orden orden = new Orden();
        orden.setCliente(cliente);
        orden.setBarbero(barbero);
        orden.setCita(cita);
        orden.setFechaCreacion(LocalDateTime.now());

        // Generar número de orden único
        String numeroOrden = generarNumeroOrden();
        orden.setNumeroOrden(numeroOrden);

        // Calcular total y agregar items
        BigDecimal total = BigDecimal.ZERO;

        for (CarritoItem carritoItem : carrito.getItems()) {
            OrdenItem ordenItem = new OrdenItem();
            ordenItem.setOrden(orden);
            ordenItem.setServicio(carritoItem.getServicio());
            ordenItem.setNombreServicio(carritoItem.getServicio().getNombre());
            ordenItem.setCantidad(carritoItem.getCantidad());
            ordenItem.setPrecioUnitario(carritoItem.getPrecioUnitario());
            ordenItem.setSubtotal(carritoItem.getSubtotal());

            orden.addItem(ordenItem);
            total = total.add(carritoItem.getSubtotal());
        }

        orden.setTotal(total);
        orden.setEstado(EstadoOrden.PENDIENTE);

        // Guardar la orden
        Orden ordenGuardada = ordenRepository.save(orden);

        // Vaciar el carrito
        carritoService.vaciarCarrito(cliente);

        return ordenGuardada;
    }

    /**
     * Genera un número único para la orden
     */
    private String generarNumeroOrden() {
        // Formato: ORD-YYYYMMDD-XXXXX (donde XXXXX son caracteres aleatorios)
        LocalDateTime now = LocalDateTime.now();
        String fecha = now.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String aleatorio = UUID.randomUUID().toString().substring(0, 5).toUpperCase();

        return "ORD-" + fecha + "-" + aleatorio;
    }

    @Override
    public List<Orden> obtenerOrdenesPorCliente(Usuario cliente) {
        return ordenRepository.findByCliente(cliente);
    }

    @Override
    public Optional<Orden> obtenerOrdenPorId(Long id) {
        return ordenRepository.findById(id);
    }

    @Override
    public Optional<Orden> obtenerOrdenPorNumero(String numeroOrden) {
        return ordenRepository.findByNumeroOrden(numeroOrden);
    }

    /**
     * Obtiene una orden con información completa incluyendo pago
     */
    @Override
    public Optional<Orden> obtenerOrdenConPago(Long ordenId) {
        Optional<Orden> ordenOpt = ordenRepository.findById(ordenId);

        if (ordenOpt.isPresent()) {
            Orden orden = ordenOpt.get();
            // Asegurar que las relaciones lazy estén cargadas
            orden.getItems().size(); // Cargar items

            // Cargar el pago si existe (singular, no plural)
            if (orden.getPago() != null) {
                // Acceder al pago para forzar la carga lazy
                orden.getPago().getId();
            }

            return Optional.of(orden);
        }

        return Optional.empty();
    }

    /**
     * Actualiza el estado de una orden y confirma la cita si es necesario
     */
    @Override
    @Transactional
    public void actualizarEstadoOrden(Long ordenId, EstadoOrden estado) {
        ordenRepository.findById(ordenId).ifPresent(orden -> {
            orden.setEstado(estado);

            // Si la orden se marca como pagada, confirmar la cita
            if (estado == EstadoOrden.PAGADA && orden.getCita() != null) {
                citaService.confirmarCita(orden.getCita().getId());
            }

            ordenRepository.save(orden);
        });
    }

    /**
     * Cancela una orden y su cita asociada
     */
    @Override
    @Transactional
    public void cancelarOrden(Long ordenId) {
        ordenRepository.findById(ordenId).ifPresent(orden -> {
            orden.setEstado(EstadoOrden.CANCELADA);

            // Si hay una cita asociada, cancelarla también
            if (orden.getCita() != null) {
                citaService.cancelarCita(orden.getCita().getId());
            }

            ordenRepository.save(orden);
        });
    }

    /**
     * Tarea programada para liberar citas de órdenes pendientes expiradas
     * Se ejecuta cada 15 minutos
     */
    @Scheduled(fixedRate = 900000) // Ejecutar cada 15 minutos
    public void liberarCitasDeOrdenesPendientesExpiradas() {
        // Obtener órdenes pendientes con más de 30 minutos de antigüedad
        LocalDateTime tiempoLimite = LocalDateTime.now().minusMinutes(30);
        List<Orden> ordenesPendientesExpiradas = ordenRepository.findByEstadoAndFechaCreacionBefore(
                EstadoOrden.PENDIENTE, tiempoLimite);

        for (Orden orden : ordenesPendientesExpiradas) {
            // Cancelar la orden
            cancelarOrden(orden.getId());
        }
    }

    /**
     * Calcula la duración total en minutos de una orden
     */
    @Override
    public int calcularDuracionTotalOrden(Orden orden) {
        int duracionTotal = 0;

        for (OrdenItem item : orden.getItems()) {
            Servicio servicio = item.getServicio();
            if (servicio != null) {
                duracionTotal += servicio.getDuracionMinutos() * item.getCantidad();
            } else {
                // Si no hay servicio, usar un valor por defecto de 30 minutos
                duracionTotal += 30 * item.getCantidad();
            }
        }

        // Asegurar un mínimo de duración
        return Math.max(duracionTotal, 30);
    }

    /**
     * Calcula la duración total en minutos de un carrito
     */
    @Override
    public int calcularDuracionTotalCarrito(Carrito carrito) {
        int duracionTotal = 0;

        for (CarritoItem item : carrito.getItems()) {
            Servicio servicio = item.getServicio();
            if (servicio != null) {
                duracionTotal += servicio.getDuracionMinutos() * item.getCantidad();
            } else {
                // Si no hay servicio, usar un valor por defecto de 30 minutos
                duracionTotal += 30 * item.getCantidad();
            }
        }

        // Asegurar un mínimo de duración
        return Math.max(duracionTotal, 30);
    }

    /**
     * Cuenta todas las órdenes en el sistema
     */
    @Override
    public long contarTodasLasOrdenes() {
        return ordenRepository.count();
    }

    /**
     * Cuenta las órdenes realizadas hoy
     */
    @Override
    public long contarOrdenesHoy() {
        LocalDateTime inicioDia = LocalDateTime.of(LocalDate.now(), LocalTime.MIDNIGHT);
        LocalDateTime finDia = inicioDia.plusDays(1);
        return ordenRepository.countByFechaCreacionBetween(inicioDia, finDia);
    }

    /**
     * Obtiene todas las órdenes
     */
    @Override
    public List<Orden> obtenerTodasLasOrdenes() {
        return ordenRepository.findAll();
    }

    /**
     * Obtiene órdenes por cita y estados
     */
    @Override
    public List<Orden> obtenerOrdenesPorCita(Cita cita, List<EstadoOrden> estados) {
        return ordenRepository.findByCitaAndEstadoIn(cita, estados);
    }

    @Override
    public List<Orden> obtenerOrdenesPorFechaCita(LocalDate fecha) {
        return ordenRepository.findByCitaFecha(fecha);
    }

    @Override
    public List<Orden> obtenerOrdenesPorRangoFechaCreacion(LocalDateTime fechaInicio, LocalDateTime fechaFin) {
        return ordenRepository.findByFechaCreacionBetween(fechaInicio, fechaFin);
    }

    @Override
    public List<Orden> buscarPorNumeroOrden(String numeroOrden) {
        return ordenRepository.findByNumeroOrdenContainingIgnoreCase(numeroOrden);
    }

}

