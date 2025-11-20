package com.usco.barber.service;

import com.usco.barber.model.Carrito;
import com.usco.barber.model.Servicio;
import com.usco.barber.model.Usuario;
import java.util.Optional;

public interface CarritoService {
    Carrito obtenerCarritoCliente(Usuario cliente);
    Carrito agregarServicio(Usuario cliente, Long servicioId, Integer cantidad);
    Carrito actualizarCantidad(Usuario cliente, Long itemId, Integer cantidad);
    void eliminarItem(Usuario cliente, Long itemId);
    void vaciarCarrito(Usuario cliente);
}
