package com.usco.barber.repository;

import com.usco.barber.model.Carrito;
import com.usco.barber.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CarritoRepository extends JpaRepository<Carrito, Long> {
    // Cambiamos el método para obtener una lista en lugar de Optional
    List<Carrito> findByCliente(Usuario cliente);

    // Método para obtener el carrito más reciente de un cliente
    @Query("SELECT c FROM Carrito c WHERE c.cliente = :cliente ORDER BY c.fechaCreacion DESC")
    List<Carrito> findLatestByCliente(@Param("cliente") Usuario cliente);
}
