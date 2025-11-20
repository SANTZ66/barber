package com.usco.barber.service;

import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import com.usco.barber.repository.TelefonoRepository;
import com.usco.barber.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class TelefonoService {

    @Autowired
    private TelefonoRepository telefonoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    /**
     * Agrega un teléfono a un usuario
     */
    @Transactional
    public Telefono agregarTelefono(Long usuarioId, String numero, String tipo, boolean principal) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + usuarioId));

        // Si este teléfono será principal, actualizar los demás
        if (principal) {
            for (Telefono tel : usuario.getTelefonos()) {
                tel.setPrincipal(false);
            }
        }

        // Si no hay teléfonos, este será principal por defecto
        if (usuario.getTelefonos().isEmpty()) {
            principal = true;
        }

        Telefono telefono = new Telefono(numero, tipo, principal);
        usuario.addTelefono(telefono);

        return telefonoRepository.save(telefono);
    }

    /**
     * Actualiza un teléfono existente
     */
    @Transactional
    public Telefono actualizarTelefono(Long telefonoId, String numero, String tipo, boolean principal) {
        Telefono telefono = telefonoRepository.findById(telefonoId)
                .orElseThrow(() -> new IllegalArgumentException("Teléfono no encontrado con ID: " + telefonoId));

        Usuario usuario = telefono.getUsuario();

        // Si este teléfono será principal, actualizar los demás
        if (principal && !telefono.isPrincipal()) {
            for (Telefono tel : usuario.getTelefonos()) {
                tel.setPrincipal(false);
            }
        }

        telefono.setNumero(numero);
        telefono.setTipo(tipo);
        telefono.setPrincipal(principal);

        return telefonoRepository.save(telefono);
    }

    /**
     * Elimina un teléfono
     */
    @Transactional
    public void eliminarTelefono(Long telefonoId) {
        Telefono telefono = telefonoRepository.findById(telefonoId)
                .orElseThrow(() -> new IllegalArgumentException("Teléfono no encontrado con ID: " + telefonoId));

        Usuario usuario = telefono.getUsuario();
        boolean eraPrincipal = telefono.isPrincipal();

        usuario.removeTelefono(telefono);
        telefonoRepository.delete(telefono);

        // Si era el principal y hay más teléfonos, establecer otro como principal
        if (eraPrincipal && !usuario.getTelefonos().isEmpty()) {
            Telefono primerTelefono = usuario.getTelefonos().get(0);
            primerTelefono.setPrincipal(true);
            telefonoRepository.save(primerTelefono);
        }
    }

    /**
     * Obtiene todos los teléfonos de un usuario
     */
    public List<Telefono> obtenerTelefonosUsuario(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + usuarioId));

        return telefonoRepository.findByUsuario(usuario);
    }

    /**
     * Obtiene el teléfono principal de un usuario
     */
    public Optional<Telefono> obtenerTelefonoPrincipal(Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + usuarioId));

        return telefonoRepository.findByUsuarioAndPrincipal(usuario, true);
    }

    /**
     * Verifica si un número de teléfono ya está registrado por otro usuario
     */
    public boolean existeNumeroEnOtroUsuario(String numero, Long usuarioId) {
        Usuario usuario = usuarioRepository.findById(usuarioId)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + usuarioId));

        return telefonoRepository.existsByNumeroAndUsuarioNot(numero, usuario);
    }

    /**
     * Obtiene un teléfono por su ID
     */
    public Optional<Telefono> obtenerTelefonoPorId(Long id) {
        return telefonoRepository.findById(id);
    }

}
