package com.usco.barber.service;

import com.usco.barber.model.Carrito;
import com.usco.barber.model.CarritoItem;
import com.usco.barber.model.Servicio;
import com.usco.barber.model.Usuario;
import com.usco.barber.repository.CarritoItemRepository;
import com.usco.barber.repository.CarritoRepository;
import com.usco.barber.repository.ServicioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class CarritoServiceImpl implements CarritoService {

    @Autowired
    private CarritoRepository carritoRepository;

    @Autowired
    private CarritoItemRepository carritoItemRepository;

    @Autowired
    private ServicioRepository servicioRepository;

    @Override
    @Transactional
    public Carrito obtenerCarritoCliente(Usuario cliente) {
        // Buscar todos los carritos del cliente
        List<Carrito> carritos = carritoRepository.findByCliente(cliente);

        // Si hay más de un carrito, eliminar los adicionales y quedarse con el primero
        if (carritos.size() > 1) {
            // Ordenar por fecha de creación (el más reciente primero)
            List<Carrito> carritosOrdenados = carritoRepository.findLatestByCliente(cliente);

            Carrito carritoConservado = carritosOrdenados.get(0);

            // Eliminar los demás carritos
            for (int i = 1; i < carritosOrdenados.size(); i++) {
                Carrito carritoAEliminar = carritosOrdenados.get(i);
                // Eliminar los items del carrito
                for (CarritoItem item : new ArrayList<>(carritoAEliminar.getItems())) {
                    carritoAEliminar.removeItem(item);
                    carritoItemRepository.delete(item);
                }
                // Eliminar el carrito
                carritoRepository.delete(carritoAEliminar);
            }

            return carritoConservado;
        }
        // Si hay exactamente un carrito, devolverlo
        else if (carritos.size() == 1) {
            return carritos.get(0);
        }
        // Si no hay carrito, crear uno nuevo
        else {
            Carrito nuevoCarrito = new Carrito();
            nuevoCarrito.setCliente(cliente);
            return carritoRepository.save(nuevoCarrito);
        }
    }

    @Override
    @Transactional
    public Carrito agregarServicio(Usuario cliente, Long servicioId, Integer cantidad) {
        // Siempre establecer cantidad a 1, independientemente del valor recibido
        cantidad = 1;

        Servicio servicio = servicioRepository.findById(servicioId)
                .orElseThrow(() -> new IllegalArgumentException("Servicio no encontrado"));

        if (!servicio.isActivo()) {
            throw new IllegalArgumentException("El servicio no está disponible");
        }

        Carrito carrito = obtenerCarritoCliente(cliente);

        // Verificar si el servicio ya está en el carrito
        Optional<CarritoItem> itemExistente = carritoItemRepository.findByCarritoAndServicio(carrito, servicio);

        if (itemExistente.isPresent()) {
            // Si ya existe, lanzar excepción en lugar de actualizar
            throw new IllegalArgumentException("Ya tienes este servicio en el carrito. Solo puedes agregar un servicio de cada tipo.");
        } else {
            // Crear nuevo item con cantidad 1
            CarritoItem nuevoItem = new CarritoItem();
            nuevoItem.setCarrito(carrito);
            nuevoItem.setServicio(servicio);
            nuevoItem.setCantidad(1); // Siempre 1
            nuevoItem.setPrecioUnitario(servicio.getPrecio());
            carrito.addItem(nuevoItem);
        }

        return carritoRepository.save(carrito);
    }

    @Override
    @Transactional
    public Carrito actualizarCantidad(Usuario cliente, Long itemId, Integer cantidad) {
        // Siempre mantener la cantidad en 1, independientemente del valor recibido
        cantidad = 1;

        Carrito carrito = obtenerCarritoCliente(cliente);

        CarritoItem item = carritoItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item no encontrado"));

        // Verificar que el item pertenece al carrito del cliente
        if (!item.getCarrito().getId().equals(carrito.getId())) {
            throw new IllegalArgumentException("El item no pertenece al carrito del cliente");
        }

        // Establecer cantidad a 1
        item.setCantidad(1);
        carritoItemRepository.save(item);

        return carritoRepository.findById(carrito.getId()).orElseThrow();
    }

    @Override
    @Transactional
    public void eliminarItem(Usuario cliente, Long itemId) {
        Carrito carrito = obtenerCarritoCliente(cliente);

        CarritoItem item = carritoItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item no encontrado"));

        // Verificar que el item pertenece al carrito del cliente
        if (!item.getCarrito().getId().equals(carrito.getId())) {
            throw new IllegalArgumentException("El item no pertenece al carrito del cliente");
        }

        carrito.removeItem(item);
        carritoItemRepository.delete(item);
        carritoRepository.save(carrito);
    }

    @Override
    @Transactional
    public void vaciarCarrito(Usuario cliente) {
        Carrito carrito = obtenerCarritoCliente(cliente);

        // Crear una lista con todos los items para evitar ConcurrentModificationException
        List<CarritoItem> itemsToRemove = new ArrayList<>(carrito.getItems());

        // Eliminar cada item individualmente
        for (CarritoItem item : itemsToRemove) {
            carrito.removeItem(item);
            carritoItemRepository.delete(item);
        }

        carritoRepository.save(carrito);
    }
}
