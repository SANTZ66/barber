package com.usco.barber.repository;

import com.usco.barber.model.Orden;
import com.usco.barber.model.Pago;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface PagoRepository extends JpaRepository<Pago, Long> {
    Optional<Pago> findByOrden(Orden orden);
    Optional<Pago> findByReferenciaPago(String referenciaPago);
}