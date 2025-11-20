package com.usco.barber.controller;

import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/perfil")
@Tag(name = "Gestión de Perfil", description = "Operaciones para gestionar el perfil del usuario autenticado")
@SecurityRequirement(name = "bearerAuth")
public class PerfilController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Operation(
            summary = "Mostrar formulario de edición de perfil",
            description = "Muestra el formulario para editar la información básica del perfil del usuario (nombre, teléfono)"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de edición mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    @GetMapping("/editar")
    public String mostrarFormularioEdicion(Authentication authentication, Model model) {
        String correoUsuario = authentication.getName();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correoUsuario);

        model.addAttribute("usuario", usuario);
        model.addAttribute("telefonoPrincipal", usuario.getTelefonoPrincipal());

        return "perfil/editar";
    }

    @Operation(
            summary = "Actualizar información del perfil",
            description = "Actualiza la información básica del perfil del usuario (nombre y teléfono principal)"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Perfil actualizado exitosamente - Redirección al dashboard"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/actualizar")
    public String actualizarPerfil(
            @Parameter(description = "Nuevo nombre del usuario", required = true, example = "Juan Pérez")
            @RequestParam("nombre") String nombre,
            @Parameter(description = "Nuevo número de teléfono", required = true, example = "+57 300 123 4567")
            @RequestParam("telefono") String telefono,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {

        try {
            String correoUsuario = authentication.getName();
            Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correoUsuario);

            // Actualizar nombre
            usuario.setNombre(nombre);

            // Actualizar teléfono
            if (telefono != null && !telefono.isEmpty()) {
                // Si ya tiene teléfono principal, actualizarlo
                boolean telefonoActualizado = false;
                for (Telefono tel : usuario.getTelefonos()) {
                    if (tel.isPrincipal()) {
                        tel.setNumero(telefono);
                        telefonoActualizado = true;
                        break;
                    }
                }

                // Si no tiene teléfono principal, crear uno nuevo
                if (!telefonoActualizado) {
                    Telefono nuevoTelefono = new Telefono(telefono, "MOVIL", true);
                    usuario.addTelefono(nuevoTelefono);
                }
            }

            usuarioService.actualizarUsuario(usuario);

            redirectAttributes.addFlashAttribute("mensajeExito",
                    "Tu perfil ha sido actualizado correctamente");

            // Redireccionar según el rol del usuario
            if (usuario.isRoleBarbero()) {
                return "redirect:/barbero/dashboard";
            } else {
                return "redirect:/cliente/dashboard";
            }

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al actualizar el perfil: " + e.getMessage());
            return "redirect:/perfil/editar";
        }
    }

    @Operation(
            summary = "Mostrar formulario de cambio de contraseña",
            description = "Muestra el formulario para cambiar la contraseña del usuario"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de cambio de contraseña mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "404", description = "Usuario no encontrado")
    })
    @GetMapping("/cambiar-password")
    public String mostrarFormularioCambioPassword(Authentication authentication, Model model) {
        String correoUsuario = authentication.getName();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correoUsuario);

        model.addAttribute("usuario", usuario);

        return "perfil/cambiar-password";
    }

    @Operation(
            summary = "Cambiar contraseña del usuario",
            description = "Procesa el cambio de contraseña del usuario con validación de la contraseña actual y requisitos de seguridad"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Contraseña actualizada exitosamente - Redirección al dashboard"),
            @ApiResponse(responseCode = "400", description = "Error de validación - Contraseña actual incorrecta o nueva contraseña no cumple requisitos"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/cambiar-password")
    public String procesarCambioPassword(
            @Parameter(description = "Contraseña actual del usuario", required = true)
            @RequestParam("passwordActual") String passwordActual,
            @Parameter(description = "Nueva contraseña (mínimo 8 caracteres)", required = true)
            @RequestParam("passwordNueva") String passwordNueva,
            @Parameter(description = "Confirmación de la nueva contraseña", required = true)
            @RequestParam("passwordConfirmar") String passwordConfirmar,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {

        try {
            String correoUsuario = authentication.getName();
            Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correoUsuario);

            // Verificar que la contraseña actual sea correcta
            if (!passwordEncoder.matches(passwordActual, usuario.getPassword())) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "La contraseña actual es incorrecta");
                return "redirect:/perfil/cambiar-password";
            }

            // Verificar que las nuevas contraseñas coincidan
            if (!passwordNueva.equals(passwordConfirmar)) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "Las contraseñas nuevas no coinciden");
                return "redirect:/perfil/cambiar-password";
            }

            // Verificar requisitos de la contraseña
            if (passwordNueva.length() < 8) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "La contraseña debe tener al menos 8 caracteres");
                return "redirect:/perfil/cambiar-password";
            }

            // Actualizar la contraseña
            usuario.setPassword(passwordEncoder.encode(passwordNueva));
            usuarioService.actualizarUsuario(usuario);

            redirectAttributes.addFlashAttribute("mensajeExito",
                    "Tu contraseña ha sido actualizada correctamente");

            // Redireccionar según el rol del usuario
            if (usuario.isRoleBarbero()) {
                return "redirect:/barbero/dashboard";
            } else {
                return "redirect:/cliente/dashboard";
            }

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al actualizar la contraseña: " + e.getMessage());
            return "redirect:/perfil/cambiar-password";
        }
    }
}
