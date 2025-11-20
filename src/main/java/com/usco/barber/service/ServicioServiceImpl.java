package com.usco.barber.service;

import com.usco.barber.model.Servicio;
import com.usco.barber.repository.ServicioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class ServicioServiceImpl implements ServicioService {

    @Autowired
    private ServicioRepository servicioRepository;

    @Override
    public List<Servicio> obtenerTodosServicios() {
        return servicioRepository.findAll();
    }

    @Override
    public List<Servicio> obtenerServiciosActivos() {
        return servicioRepository.findByActivoTrue();
    }

    @Override
    public List<Servicio> obtenerServiciosPorCategoria(String categoria) {
        return servicioRepository.findByActivoTrueAndCategoria(categoria);
    }

    @Override
    public Optional<Servicio> obtenerServicioPorId(Long id) {
        return servicioRepository.findById(id);
    }

    @Override
    public Servicio guardarServicio(Servicio servicio) {
        return servicioRepository.save(servicio);
    }

    @Override
    public void eliminarServicio(Long id) {
        servicioRepository.deleteById(id);
    }

    @Override
    public void activarServicio(Long id) {
        servicioRepository.findById(id).ifPresent(servicio -> {
            servicio.setActivo(true);
            servicioRepository.save(servicio);
        });
    }

    @Override
    public void desactivarServicio(Long id) {
        servicioRepository.findById(id).ifPresent(servicio -> {
            servicio.setActivo(false);
            servicioRepository.save(servicio);
        });
    }
}