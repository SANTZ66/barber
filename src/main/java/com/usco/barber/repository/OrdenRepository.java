package com.usco.barber.repository;

import com.usco.barber.model.Cita;
import com.usco.barber.model.EstadoOrden;
import com.usco.barber.model.Orden;
import com.usco.barber.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrdenRepository extends JpaRepository<Orden, Long> {
    List<Orden> findByCliente(Usuario cliente);
    Optional<Orden> findByNumeroOrden(String numeroOrden);

    // Nuevos métodos
    List<Orden> findByEstadoIn(List<EstadoOrden> estados);

    // Buscar órdenes por cita
    List<Orden> findByCitaAndEstadoIn(Cita cita, List<EstadoOrden> estados);

    // Buscar órdenes activas por barbero y fecha de cita
    @Query("SELECT o FROM Orden o WHERE o.barbero.id = :barberoId AND o.cita.fecha = :fecha AND o.estado IN :estados")
    List<Orden> findByBarberoIdAndCitaFechaAndEstadoIn(
            @Param("barberoId") Long barberoId,
            @Param("fecha") LocalDate fecha,
            @Param("estados") List<EstadoOrden> estados);

    // Verificar si una cita ya está asignada a una orden activa
    boolean existsByCitaAndEstadoIn(Cita cita, List<EstadoOrden> estados);

    // Buscar órdenes pendientes expiradas
    List<Orden> findByEstadoAndFechaCreacionBefore(EstadoOrden estado, LocalDateTime fechaLimite);

    // Método para cargar una orden con todas sus relaciones incluyendo teléfonos
    @Query("SELECT o FROM Orden o " +
            "LEFT JOIN FETCH o.cliente c " +
            "LEFT JOIN FETCH c.telefonos " +
            "LEFT JOIN FETCH o.barbero " +
            "LEFT JOIN FETCH o.pago " +
            "LEFT JOIN FETCH o.cita " +
            "LEFT JOIN FETCH o.items " +
            "WHERE o.id = :id")
    Optional<Orden> findByIdWithDetails(@Param("id") Long id);

    long countByFechaCreacionBetween(LocalDateTime inicio, LocalDateTime fin);

    List<Orden> findByCitaFecha(LocalDate fecha);
    List<Orden> findByFechaCreacionBetween(LocalDateTime inicio, LocalDateTime fin);
    List<Orden> findByNumeroOrdenContainingIgnoreCase(String numeroOrden);


}



