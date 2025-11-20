package com.usco.barber.service;

import com.usco.barber.model.*;
import com.usco.barber.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CitaServiceImpl implements CitaService {

    @Autowired
    private CitaRepository citaRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private EstadoCitaRepository estadoCitaRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private OrdenRepository ordenRepository;

    @Autowired
    private CarritoService carritoService;

    private final LocalTime HORA_APERTURA = LocalTime.of(8, 0);
    private final LocalTime HORA_CIERRE = LocalTime.of(19, 0);
    private final int INTERVALO_MINUTOS = 30;
    private final int TIEMPO_PREPARACION_MINUTOS = 5; // Tiempo entre citas

    @Override
    public Usuario obtenerClientePorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo).orElse(null);
    }

    @Override
    @Transactional
    public Cita agendarCita(LocalDate fecha, LocalTime hora, Usuario cliente, Long barberoId) {
        if (fecha.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("No se pueden agendar citas en fechas pasadas");
        }

        if (hora.isBefore(HORA_APERTURA) || hora.isAfter(HORA_CIERRE)) {
            throw new IllegalArgumentException("La hora está fuera del horario de atención");
        }

        Optional<Usuario> barberoOpt = usuarioRepository.findById(barberoId);
        if (barberoOpt.isEmpty()) {
            throw new IllegalArgumentException("Barbero no encontrado");
        }

        Usuario barbero = barberoOpt.get();
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        if (!barbero.getRol().equals(rolBarbero)) {
            throw new IllegalArgumentException("El usuario seleccionado no es un barbero");
        }

        EstadoCita estadoCancelada = estadoCitaRepository.findByNombre("CANCELADA")
                .orElseThrow(() -> new IllegalStateException("Estado CANCELADA no encontrado"));

        boolean citaExistente = citaRepository.existsByFechaAndHoraAndBarberoAndEstadoNot(
                fecha, hora, barbero, estadoCancelada);

        if (citaExistente) {
            throw new IllegalArgumentException("El barbero ya tiene una cita agendada a esa hora");
        }

        EstadoCita estadoPendiente = estadoCitaRepository.findByNombre("PENDIENTE")
                .orElseThrow(() -> new IllegalStateException("Estado PENDIENTE no encontrado"));

        Cita cita = new Cita();
        cita.setFecha(fecha);
        cita.setHora(hora);
        cita.setEstado(estadoPendiente);
        cita.setCliente(cliente);
        cita.setBarbero(barbero);

        return citaRepository.save(cita);
    }


    @Override
    public void confirmarCita(Long id) {
        Cita cita = citaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cita no encontrada con ID: " + id));

        EstadoCita estadoConfirmada = estadoCitaRepository.findByNombre("CONFIRMADA")
                .orElseThrow(() -> new IllegalStateException("Estado CONFIRMADA no encontrado"));

        cita.setEstado(estadoConfirmada);
        citaRepository.save(cita);
    }

    @Override
    public void cancelarCita(Long id) {
        Cita cita = citaRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cita no encontrada con ID: " + id));

        EstadoCita estadoCancelada = estadoCitaRepository.findByNombre("CANCELADA")
                .orElseThrow(() -> new IllegalStateException("Estado CANCELADA no encontrado"));

        cita.setEstado(estadoCancelada);
        citaRepository.save(cita);
    }

    @Override
    public List<Cita> obtenerCitasCliente(Usuario cliente) {
        return citaRepository.findByClienteOrderByFechaAscHoraAsc(cliente);
    }

    @Override
    public List<Cita> obtenerCitasBarbero(Usuario barbero) {
        return citaRepository.findByBarberoOrderByFechaAscHoraAsc(barbero);
    }

    @Override
    public List<Cita> obtenerCitasPorFechaYBarbero(LocalDate fecha, Usuario barbero) {
        return citaRepository.findByFechaAndBarberoOrderByHoraAsc(fecha, barbero);
    }

    @Override
    public List<Usuario> obtenerTodosBarberos() {
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        return usuarioRepository.findByRol(rolBarbero);
    }

    @Override
    public List<Cita> obtenerTodasLasCitas() {
        return citaRepository.findAll();
    }

    @Override
    public long contarTodasLasCitas() {
        return citaRepository.count();
    }

    @Override
    public long contarCitasHoy() {
        return citaRepository.countByFecha(LocalDate.now());
    }

    @Override
    public Optional<Cita> obtenerCitaPorId(Long id) {
        return citaRepository.findById(id);
    }

    @Override
    public List<LocalTime> obtenerHorasDisponibles(LocalDate fecha, Long barberoId) {
        // Generar todos los slots de tiempo disponibles
        List<LocalTime> todasLasHoras = new ArrayList<>();
        LocalTime hora = HORA_APERTURA;
        while (!hora.isAfter(HORA_CIERRE.minusMinutes(INTERVALO_MINUTOS))) {
            todasLasHoras.add(hora);
            hora = hora.plusMinutes(INTERVALO_MINUTOS);
        }

        // Si la fecha es hoy, eliminar las horas que ya pasaron
        if (fecha.equals(LocalDate.now())) {
            LocalTime ahora = LocalTime.now();
            todasLasHoras.removeIf(h -> h.isBefore(ahora));
        }

        Optional<Usuario> barberoOpt = usuarioRepository.findById(barberoId);
        if (barberoOpt.isEmpty()) return todasLasHoras;

        Usuario barbero = barberoOpt.get();
        EstadoCita estadoCancelada = estadoCitaRepository.findByNombre("CANCELADA")
                .orElseThrow(() -> new IllegalStateException("Estado CANCELADA no encontrado"));

        // Obtener citas activas para este barbero en esta fecha
        List<Cita> citasActivas = citaRepository.findByFechaAndBarberoOrderByHoraAsc(fecha, barbero)
                .stream()
                .filter(cita -> !cita.getEstado().equals(estadoCancelada))
                .collect(Collectors.toList());

        // Crear un mapa de bloques de tiempo ocupados
        Map<LocalTime, Integer> bloquesOcupados = new HashMap<>();

        // Procesar citas existentes
        for (Cita cita : citasActivas) {
            // Buscar órdenes asociadas a esta cita
            List<Orden> ordenesAsociadas = ordenRepository.findByCitaAndEstadoIn(
                    cita,
                    Arrays.asList(EstadoOrden.PENDIENTE, EstadoOrden.PAGADA)
            );

            int duracionMinutos = INTERVALO_MINUTOS; // Duración mínima por defecto

            if (!ordenesAsociadas.isEmpty()) {
                // Si hay una orden asociada, calcular duración basada en servicios
                Orden orden = ordenesAsociadas.get(0); // Tomamos la primera orden
                duracionMinutos = calcularDuracionTotalOrden(orden);
            }

            // Marcar todos los slots que ocupa esta cita
            bloquearSlots(bloquesOcupados, cita.getHora(), duracionMinutos);
        }

        // Eliminar horas ocupadas
        for (Map.Entry<LocalTime, Integer> bloque : bloquesOcupados.entrySet()) {
            LocalTime horaInicio = bloque.getKey();
            int duracionTotal = bloque.getValue();

            // Calcular cuántos slots de 30 minutos ocupa
            int slotsOcupados = (int) Math.ceil((double) duracionTotal / INTERVALO_MINUTOS);

            // Eliminar todos los slots afectados
            for (int i = 0; i < slotsOcupados; i++) {
                LocalTime slotAEliminar = horaInicio.plusMinutes(i * INTERVALO_MINUTOS);
                todasLasHoras.remove(slotAEliminar);
            }
        }

        return todasLasHoras;
    }

    @Override
    public List<LocalTime> obtenerHorasDisponiblesParaCarrito(LocalDate fecha, Long barberoId, Long clienteId) {
        // Obtener todas las horas disponibles normalmente
        List<LocalTime> horasDisponibles = obtenerHorasDisponibles(fecha, barberoId);

        // Si no hay cliente o no hay horas disponibles, retornar lo que hay
        if (clienteId == null || horasDisponibles.isEmpty()) {
            return horasDisponibles;
        }

        // Obtener el cliente
        Usuario cliente = usuarioRepository.findById(clienteId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado"));

        // Obtener el carrito del cliente
        Carrito carrito = carritoService.obtenerCarritoCliente(cliente);

        // Si el carrito está vacío, retornar todas las horas disponibles
        if (carrito.getItems().isEmpty()) {
            return horasDisponibles;
        }

        // Calcular duración total de los servicios en el carrito
        int duracionCarrito = calcularDuracionTotalCarrito(carrito);

        // Filtrar horas que permitan completar el servicio antes del cierre
        return horasDisponibles.stream()
                .filter(hora -> {
                    LocalTime horaFinServicio = hora.plusMinutes(duracionCarrito);
                    return !horaFinServicio.isAfter(HORA_CIERRE);
                })
                .collect(Collectors.toList());
    }

    // Método auxiliar para bloquear slots de tiempo
    private void bloquearSlots(Map<LocalTime, Integer> bloquesOcupados, LocalTime horaInicio, int duracionMinutos) {
        // Añadir tiempo de preparación
        int duracionTotal = duracionMinutos + TIEMPO_PREPARACION_MINUTOS;
        bloquesOcupados.put(horaInicio, duracionTotal);
    }

    // Método para calcular la duración total de una orden
    private int calcularDuracionTotalOrden(Orden orden) {
        int duracionTotal = 0;

        for (OrdenItem item : orden.getItems()) {
            // Obtener el servicio asociado
            Servicio servicio = item.getServicio();
            if (servicio != null) {
                // Multiplicar duración por cantidad
                duracionTotal += servicio.getDuracionMinutos() * item.getCantidad();
            } else {
                // Si no hay servicio, usar un valor por defecto
                duracionTotal += INTERVALO_MINUTOS * item.getCantidad();
            }
        }

        // Asegurar un mínimo de duración
        return Math.max(duracionTotal, INTERVALO_MINUTOS);
    }

    // Método para calcular la duración total de un carrito
    private int calcularDuracionTotalCarrito(Carrito carrito) {
        int duracionTotal = 0;

        for (CarritoItem item : carrito.getItems()) {
            // Obtener el servicio asociado
            Servicio servicio = item.getServicio();
            if (servicio != null) {
                // Multiplicar duración por cantidad
                duracionTotal += servicio.getDuracionMinutos() * item.getCantidad();
            } else {
                // Si no hay servicio, usar un valor por defecto
                duracionTotal += INTERVALO_MINUTOS * item.getCantidad();
            }
        }

        // Asegurar un mínimo de duración
        return Math.max(duracionTotal, INTERVALO_MINUTOS);
    }

    @Override
    public boolean esDiaDisponible(LocalDate fecha, Long barberoId) {
        return !obtenerHorasDisponibles(fecha, barberoId).isEmpty();
    }

    @Override
    public List<LocalTime> obtenerHorasDisponiblesParaCualquierBarbero(LocalDate fecha) {
        Set<LocalTime> disponibles = new HashSet<>();
        for (Usuario barbero : obtenerTodosBarberos()) {
            disponibles.addAll(obtenerHorasDisponibles(fecha, barbero.getId()));
        }
        return disponibles.stream().sorted().collect(Collectors.toList());
    }

    @Override
    public boolean esDiaDisponibleParaCualquierBarbero(LocalDate fecha) {
        return obtenerTodosBarberos().stream()
                .anyMatch(barbero -> esDiaDisponible(fecha, barbero.getId()));
    }

    @Override
    public List<Usuario> obtenerBarberosDisponibles(LocalDate fecha, LocalTime hora) {
        return obtenerTodosBarberos().stream()
                .filter(barbero -> obtenerHorasDisponibles(fecha, barbero.getId()).contains(hora))
                .collect(Collectors.toList());
    }

}



