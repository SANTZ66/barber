package com.usco.barber.repository;

import com.usco.barber.model.Usuario;
import com.usco.barber.model.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByCorreo(String correo);

    // Nuevo método que carga los teléfonos junto con el usuario
    @Query("SELECT u FROM Usuario u LEFT JOIN FETCH u.telefonos WHERE u.correo = :correo")
    Optional<Usuario> findByCorreoWithTelefonos(@Param("correo") String correo);

    boolean existsByCorreo(String correo);

    List<Usuario> findByRol(Rol rol);
    long countByRol(Rol rol);
}


