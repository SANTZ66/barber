package com.usco.barber.repository;

import com.usco.barber.model.EstadoCita;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EstadoCitaRepository extends JpaRepository<EstadoCita, Long> {
    Optional<EstadoCita> findByNombre(String nombre);
    boolean existsByNombre(String nombre);
}
