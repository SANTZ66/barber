package com.usco.barber.service;

import com.usco.barber.model.Cita;
import com.usco.barber.model.Usuario;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

public interface CitaService {

    // Métodos de gestión de citas
    Cita agendarCita(LocalDate fecha, LocalTime hora, Usuario cliente, Long barberoId);
    void cancelarCita(Long id);
    void confirmarCita(Long id);

    // Métodos de consulta de citas
    Optional<Cita> obtenerCitaPorId(Long id);
    List<Cita> obtenerCitasCliente(Usuario cliente);
    List<Cita> obtenerCitasBarbero(Usuario barbero);
    List<Cita> obtenerCitasPorFechaYBarbero(LocalDate fecha, Usuario barbero);
    List<Cita> obtenerTodasLasCitas();

    // Métodos para disponibilidad
    List<LocalTime> obtenerHorasDisponibles(LocalDate fecha, Long barberoId);
    List<LocalTime> obtenerHorasDisponiblesParaCarrito(LocalDate fecha, Long barberoId, Long clienteId);
    boolean esDiaDisponible(LocalDate fecha, Long barberoId);
    List<LocalTime> obtenerHorasDisponiblesParaCualquierBarbero(LocalDate fecha);
    boolean esDiaDisponibleParaCualquierBarbero(LocalDate fecha);
    List<Usuario> obtenerBarberosDisponibles(LocalDate fecha, LocalTime hora);

    // Métodos de gestión de usuarios y estadísticas
    Usuario obtenerClientePorCorreo(String correo);
    List<Usuario> obtenerTodosBarberos();
    long contarTodasLasCitas();
    long contarCitasHoy();
}







