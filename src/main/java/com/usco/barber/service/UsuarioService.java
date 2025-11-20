package com.usco.barber.service;

import com.usco.barber.model.Rol;
import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import com.usco.barber.repository.RolRepository;
import com.usco.barber.repository.TelefonoRepository;
import com.usco.barber.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private TelefonoRepository telefonoRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private FileUploadService fileUploadService;

    // Registrar un nuevo cliente
    @Transactional
    public Usuario registrarCliente(Usuario usuario, String telefono) {
        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_CLIENTE no encontrado"));

        usuario.setRol(rolCliente);
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        usuario.setActivo(true);

        // Agregar teléfono si se proporciona
        if (telefono != null && !telefono.trim().isEmpty()) {
            Telefono tel = new Telefono(telefono, "MOVIL", true);
            usuario.addTelefono(tel);
        }

        return usuarioRepository.save(usuario);
    }

    // Actualizar usuario
    @Transactional
    public Usuario actualizarUsuario(Usuario usuario) {
        // Verificar que el usuario existe
        usuarioRepository.findById(usuario.getId())
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + usuario.getId()));

        return usuarioRepository.save(usuario);
    }

    // Registrar un nuevo barbero (método original mantenido para compatibilidad)
    @Transactional
    public Usuario registrarBarbero(String nombre, String correo, String password, String telefono) {
        return registrarBarberoConImagen(nombre, correo, password, telefono, null);
    }

    // NUEVO: Registrar barbero con imagen
    @Transactional
    public Usuario registrarBarberoConImagen(String nombre, String correo, String password,
                                             String telefono, String imagenPerfil) {
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        Usuario barbero = new Usuario();
        barbero.setNombre(nombre);
        barbero.setCorreo(correo);
        barbero.setPassword(passwordEncoder.encode(password));
        barbero.setRol(rolBarbero);
        barbero.setActivo(true);
        barbero.setImagenPerfil(imagenPerfil); // NUEVO: Asignar imagen

        // Guardar barbero primero
        Usuario barberoGuardado = usuarioRepository.save(barbero);

        // Agregar teléfono si se proporciona
        if (telefono != null && !telefono.trim().isEmpty()) {
            Telefono tel = new Telefono();
            tel.setNumero(telefono);
            tel.setTipo("MOVIL");
            tel.setPrincipal(true);
            tel.setUsuario(barberoGuardado);
            telefonoRepository.save(tel);
        }

        return barberoGuardado;
    }

    // NUEVO: Actualizar imagen de barbero
    @Transactional
    public Usuario actualizarImagenBarbero(Long barberoId, String nuevaImagen) {
        Usuario barbero = usuarioRepository.findById(barberoId)
                .orElseThrow(() -> new IllegalArgumentException("Barbero no encontrado con ID: " + barberoId));

        // Verificar que es un barbero
        if (!barbero.isRoleBarbero()) {
            throw new IllegalArgumentException("El usuario no es un barbero");
        }

        // Eliminar imagen anterior si existe
        String nombreArchivo = barbero.getImagenPerfil();
        if (nombreArchivo != null && !nombreArchivo.isEmpty()) {
            boolean eliminado = fileUploadService.eliminarImagenBarberoSeguro(nombreArchivo);
            if (!eliminado) {
                System.out.println("No se pudo eliminar la imagen del barbero: " + nombreArchivo);
            }
        }

        // Asignar nueva imagen
        barbero.setImagenPerfil(nuevaImagen);
        return usuarioRepository.save(barbero);
    }

    // NUEVO: Eliminar imagen de barbero
    @Transactional
    public Usuario eliminarImagenBarbero(Long barberoId) {
        Usuario barbero = usuarioRepository.findById(barberoId)
                .orElseThrow(() -> new IllegalArgumentException("Barbero no encontrado con ID: " + barberoId));

        // Verificar que es un barbero
        if (!barbero.isRoleBarbero()) {
            throw new IllegalArgumentException("El usuario no es un barbero");
        }

        // Eliminar archivo físico si existe
        if (barbero.getImagenPerfil() != null && !barbero.getImagenPerfil().isEmpty()) {
            try {
                fileUploadService.eliminarImagenBarbero(barbero.getImagenPerfil());
            } catch (IOException e) {
                System.err.println("Error al eliminar imagen de barbero: " + e.getMessage());
                // Continuar con la actualización aunque falle la eliminación del archivo
            }
        }

        // Limpiar campo en base de datos
        barbero.setImagenPerfil(null);
        return usuarioRepository.save(barbero);
    }

    // Cambiar el estado de un barbero (activar/desactivar)
    @Transactional
    public Usuario cambiarEstadoBarbero(Long id, boolean activo) {
        Usuario barbero = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Barbero no encontrado con ID: " + id));

        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        if (!barbero.getRol().equals(rolBarbero)) {
            throw new IllegalArgumentException("El usuario no es un barbero");
        }

        // Si se está desactivando el barbero, también eliminar su imagen
        if (!activo && barbero.getImagenPerfil() != null && !barbero.getImagenPerfil().isEmpty()) {
            try {
                fileUploadService.eliminarImagenBarbero(barbero.getImagenPerfil());
                barbero.setImagenPerfil(null);
            } catch (IOException e) {
                System.err.println("Error al eliminar imagen del barbero desactivado: " + e.getMessage());
                // Continuar con la desactivación aunque falle la eliminación de la imagen
            }
        }

        barbero.setActivo(activo);
        return usuarioRepository.save(barbero);
    }

    // Verificar si un correo ya está registrado
    public boolean existeCorreo(String correo) {
        return usuarioRepository.existsByCorreo(correo);
    }

    // Obtener todos los usuarios
    public List<Usuario> obtenerTodosLosUsuarios() {
        return usuarioRepository.findAll();
    }

    // Obtener todos los barberos (para administración)
    public List<Usuario> obtenerTodosBarberos() {
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        return usuarioRepository.findByRol(rolBarbero);
    }

    // Obtener solo barberos activos (para clientes)
    public List<Usuario> obtenerBarberosActivos() {
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        return usuarioRepository.findByRol(rolBarbero)
                .stream()
                .filter(Usuario::isActivo)
                .collect(Collectors.toList());
    }

    // NUEVO: Obtener barberos activos con imágenes (para checkout mejorado)
    public List<Usuario> obtenerBarberosActivosConImagenes() {
        return obtenerBarberosActivos()
                .stream()
                .sorted((b1, b2) -> {
                    // Priorizar barberos con imagen
                    boolean b1TieneImagen = b1.tieneImagenPerfil();
                    boolean b2TieneImagen = b2.tieneImagenPerfil();

                    if (b1TieneImagen && !b2TieneImagen) return -1;
                    if (!b1TieneImagen && b2TieneImagen) return 1;

                    // Si ambos tienen o no tienen imagen, ordenar por nombre
                    return b1.getNombre().compareTo(b2.getNombre());
                })
                .collect(Collectors.toList());
    }

    // Obtener un usuario por su ID
    public Usuario obtenerUsuarioPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));
    }

    // Contar barberos
    public long contarBarberos() {
        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        return usuarioRepository.countByRol(rolBarbero);
    }

    // Contar clientes
    public long contarClientes() {
        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_CLIENTE no encontrado"));

        return usuarioRepository.countByRol(rolCliente);
    }

    // Actualizar datos básicos del usuario
    @Transactional
    public Usuario actualizarDatosUsuario(Long id, String nombre, String correo) {
        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con ID: " + id));

        // Verificar si el correo ya está en uso por otro usuario
        if (!usuario.getCorreo().equals(correo) && usuarioRepository.existsByCorreo(correo)) {
            throw new IllegalArgumentException("El correo ya está en uso por otro usuario");
        }

        usuario.setNombre(nombre);
        usuario.setCorreo(correo);

        return usuarioRepository.save(usuario);
    }

    /**
     * Obtiene un usuario por su correo
     */
    public Usuario obtenerUsuarioPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con correo: " + correo));
    }
}
