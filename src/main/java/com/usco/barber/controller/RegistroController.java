package com.usco.barber.controller;

import com.usco.barber.model.Usuario;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@Tag(name = "Registro de Usuarios", description = "Operaciones para el registro de nuevos usuarios en el sistema")
public class RegistroController {

    @Autowired
    private UsuarioService usuarioService;

    @Operation(
            summary = "Mostrar formulario de registro",
            description = "Muestra el formulario de registro para nuevos usuarios. Si el usuario ya está autenticado, redirige al home"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de registro mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "302", description = "Usuario ya autenticado - Redirección al home")
    })
    @GetMapping("/registro")
    public String mostrarFormularioRegistro(Model model, Authentication auth) {
        if (auth != null && auth.isAuthenticated()) {
            return "redirect:/home";
        }
        model.addAttribute("usuario", new Usuario());
        return "registro";
    }

    @Operation(
            summary = "Registrar nuevo usuario",
            description = "Procesa el registro de un nuevo usuario cliente con validaciones completas de datos únicos y formato"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Usuario registrado exitosamente - Redirección al login"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos del formulario",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "409", description = "Conflicto - El correo ya existe en el sistema",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "500", description = "Error interno durante el registro",
                    content = @Content(mediaType = "text/html"))
    })
    @PostMapping("/registro")
    public String registrarUsuario(
            @Parameter(description = "Datos del usuario a registrar", required = true)
            @Valid @ModelAttribute("usuario") Usuario usuario,
            BindingResult result,
            @Parameter(description = "Número de teléfono del usuario", required = true, example = "+57 300 123 4567")
            @RequestParam("telefono") String telefono,
            Model model) {

        if (usuarioService.existeCorreo(usuario.getCorreo())) {
            result.rejectValue("correo", "error.usuario", "Ya existe un usuario con ese correo");
        }

        // Validación del teléfono
        if (telefono == null || telefono.trim().isEmpty()) {
            model.addAttribute("telefonoError", "El teléfono es obligatorio");
            return "registro";
        }

        if (result.hasErrors()) {
            return "registro";
        }

        try {
            // Llamamos al método registrarCliente con el objeto usuario y el teléfono
            usuarioService.registrarCliente(usuario, telefono);

            return "redirect:/login?registroExitoso";
        } catch (Exception e) {
            model.addAttribute("error", "Error al registrar: " + e.getMessage());
            return "registro";
        }
    }
}
