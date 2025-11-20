package com.usco.barber.repository;

import com.usco.barber.model.Carrito;
import com.usco.barber.model.CarritoItem;
import com.usco.barber.model.Servicio;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarritoItemRepository extends JpaRepository<CarritoItem, Long> {
    Optional<CarritoItem> findByCarritoAndServicio(Carrito carrito, Servicio servicio);
}