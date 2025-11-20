package com.usco.barber.repository;

import com.usco.barber.model.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ServicioRepository extends JpaRepository<Servicio, Long> {
    List<Servicio> findByActivoTrue();
    List<Servicio> findByCategoria(String categoria);
    List<Servicio> findByActivoTrueAndCategoria(String categoria);
}