package com.usco.barber.repository;

import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TelefonoRepository extends JpaRepository<Telefono, Long> {
    List<Telefono> findByUsuario(Usuario usuario);
    Optional<Telefono> findByUsuarioAndPrincipal(Usuario usuario, boolean principal);
    boolean existsByNumeroAndUsuarioNot(String numero, Usuario usuario);
}
