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
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/cliente")
@Tag(name = "Panel del Cliente", description = "Operaciones del panel principal del cliente")
@SecurityRequirement(name = "bearerAuth")
public class ClienteController {

    @Autowired
    private UsuarioService usuarioService;

    @Operation(
            summary = "Redirección a dashboard",
            description = "Redirige desde /cliente/home al dashboard principal del cliente"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Redirección exitosa al dashboard"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/home")
    public String home() {
        return "redirect:/cliente/dashboard";
    }

    @Operation(
            summary = "Dashboard del cliente",
            description = "Muestra el panel principal del cliente con acceso a todas las funcionalidades"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dashboard cargado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente")
    })
    @GetMapping("/dashboard")
    public String dashboard() {
        return "cliente/dashboard";
    }

    @Operation(
            summary = "Mostrar formulario de completar perfil",
            description = "Muestra el formulario para que el cliente complete su perfil agregando información faltante como teléfono"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de completar perfil mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "302", description = "Redirección al dashboard si el perfil ya está completo"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente")
    })
    @GetMapping("/completar-perfil")
    public String mostrarFormularioCompletarPerfil(Authentication authentication, Model model) {
        String correo = authentication.getName();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correo);

        // Si ya tiene teléfono principal, redirige al dashboard
        if (usuario.getTelefonoPrincipal() != null && !usuario.getTelefonoPrincipal().isEmpty()) {
            return "redirect:/cliente/dashboard";
        }

        model.addAttribute("usuario", usuario);
        return "cliente/completar-perfil";
    }

    @Operation(
            summary = "Completar perfil del cliente",
            description = "Procesa el formulario para completar el perfil del cliente agregando su número de teléfono principal"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Perfil completado exitosamente - Redirección al dashboard"),
            @ApiResponse(responseCode = "400", description = "Error de validación en el número de teléfono"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/completar-perfil")
    public String completarPerfil(
            Authentication authentication,
            @Parameter(description = "Número de teléfono del cliente", required = true, example = "+57 300 123 4567")
            @RequestParam("telefono") String numeroTelefono) {
        String correo = authentication.getName();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(correo);

        // Crear un nuevo objeto Telefono
        Telefono telefono = new Telefono();
        telefono.setNumero(numeroTelefono);
        telefono.setPrincipal(true); // Marcarlo como principal

        // Añadir el teléfono al usuario
        usuario.addTelefono(telefono);

        // Guardar los cambios
        usuarioService.actualizarUsuario(usuario);

        return "redirect:/cliente/dashboard";
    }
}
