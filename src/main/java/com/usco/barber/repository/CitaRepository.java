package com.usco.barber.repository;

import com.usco.barber.model.Cita;
import com.usco.barber.model.EstadoCita;
import com.usco.barber.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface CitaRepository extends JpaRepository<Cita, Long> {
    List<Cita> findByClienteOrderByFechaAscHoraAsc(Usuario cliente);
    List<Cita> findByBarberoOrderByFechaAscHoraAsc(Usuario barbero);
    List<Cita> findByFechaAndBarberoOrderByHoraAsc(LocalDate fecha, Usuario barbero);

    // Método modificado para verificar citas no canceladas
    boolean existsByFechaAndHoraAndBarberoAndEstadoNot(LocalDate fecha, LocalTime hora, Usuario barbero, EstadoCita estado);

    // Método original (lo mantenemos por compatibilidad)
    boolean existsByFechaAndHoraAndBarbero(LocalDate fecha, LocalTime hora, Usuario barbero);

    // Para encontrar citas por fecha, hora y barbero
    List<Cita> findByFechaAndHoraAndBarbero(LocalDate fecha, LocalTime hora, Usuario barbero);

    long countByFecha(LocalDate fecha);
}


