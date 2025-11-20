package com.usco.barber.service;

import com.usco.barber.model.Servicio;
import java.util.List;
import java.util.Optional;

public interface ServicioService {
    List<Servicio> obtenerTodosServicios();
    List<Servicio> obtenerServiciosActivos();
    List<Servicio> obtenerServiciosPorCategoria(String categoria);
    Optional<Servicio> obtenerServicioPorId(Long id);
    Servicio guardarServicio(Servicio servicio);
    void eliminarServicio(Long id);
    void activarServicio(Long id);
    void desactivarServicio(Long id);
}
