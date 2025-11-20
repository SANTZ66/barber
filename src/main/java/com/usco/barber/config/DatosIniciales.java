package com.usco.barber.config;

import com.usco.barber.model.EstadoCita;
import com.usco.barber.model.Rol;
import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import com.usco.barber.repository.EstadoCitaRepository;
import com.usco.barber.repository.RolRepository;
import com.usco.barber.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder; // Cambia este import
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

@Component
public class DatosIniciales implements CommandLineRunner {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private EstadoCitaRepository estadoCitaRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;  // Cambia BCryptPasswordEncoder por PasswordEncoder


    @Override
    public void run(String... args) throws Exception {
        // Inicializar roles si no existen
        if (rolRepository.count() == 0) {
            Rol rolAdmin = new Rol("ROLE_ADMIN", "Administrador del sistema");
            Rol rolBarbero = new Rol("ROLE_BARBERO", "Barbero que atiende citas");
            Rol rolCliente = new Rol("ROLE_CLIENTE", "Cliente que agenda citas");

            rolRepository.saveAll(Arrays.asList(rolAdmin, rolBarbero, rolCliente));
            System.out.println("Roles iniciales creados correctamente");
        }

        // Inicializar estados de cita si no existen
        if (estadoCitaRepository.count() == 0) {
            EstadoCita estadoPendiente = new EstadoCita("PENDIENTE", "Cita agendada pero pendiente de confirmación");
            EstadoCita estadoConfirmada = new EstadoCita("CONFIRMADA", "Cita confirmada por el barbero");
            EstadoCita estadoCancelada = new EstadoCita("CANCELADA", "Cita cancelada por el cliente o barbero");

            estadoCitaRepository.saveAll(Arrays.asList(estadoPendiente, estadoConfirmada, estadoCancelada));
            System.out.println("Estados de cita iniciales creados correctamente");
        }

        // Verificar si ya existen usuarios
        if (usuarioRepository.count() > 0) {
            return; // No cargar datos si ya existen usuarios
        }

        // Obtener roles
        Rol rolAdmin = rolRepository.findByNombre("ROLE_ADMIN")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_ADMIN no encontrado"));

        Rol rolBarbero = rolRepository.findByNombre("ROLE_BARBERO")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_BARBERO no encontrado"));

        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new IllegalStateException("Rol ROLE_CLIENTE no encontrado"));

        // Crear usuarios de prueba
        Usuario admin = new Usuario();
        admin.setNombre("Administrador");
        admin.setCorreo("admin@barberia.com");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setRol(rolAdmin);
        admin.addTelefono(new Telefono("3001234567", "MOVIL", true));

        Usuario barbero1 = new Usuario();
        barbero1.setNombre("Juan Pérez");
        barbero1.setCorreo("juan@barberia.com");
        barbero1.setPassword(passwordEncoder.encode("barbero123"));
        barbero1.setRol(rolBarbero);
        barbero1.addTelefono(new Telefono("3112345678", "MOVIL", true));
        barbero1.addTelefono(new Telefono("6087654321", "FIJO", false));

        Usuario barbero2 = new Usuario();
        barbero2.setNombre("Carlos Rodríguez");
        barbero2.setCorreo("carlos@barberia.com");
        barbero2.setPassword(passwordEncoder.encode("barbero123"));
        barbero2.setRol(rolBarbero);
        barbero2.addTelefono(new Telefono("3223456789", "MOVIL", true));

        Usuario cliente1 = new Usuario();
        cliente1.setNombre("Pedro Gómez");
        cliente1.setCorreo("pedro@example.com");
        cliente1.setPassword(passwordEncoder.encode("cliente123"));
        cliente1.setRol(rolCliente);
        cliente1.addTelefono(new Telefono("3134567890", "MOVIL", true));

        Usuario cliente2 = new Usuario();
        cliente2.setNombre("María López");
        cliente2.setCorreo("maria@example.com");
        cliente2.setPassword(passwordEncoder.encode("cliente123"));
        cliente2.setRol(rolCliente);
        cliente2.addTelefono(new Telefono("3145678901", "MOVIL", true));
        cliente2.addTelefono(new Telefono("6081234567", "FIJO", false));

        // Guardar usuarios
        List<Usuario> usuarios = Arrays.asList(admin, barbero1, barbero2, cliente1, cliente2);
        usuarioRepository.saveAll(usuarios);

        System.out.println("Datos iniciales cargados correctamente");
    }
}


