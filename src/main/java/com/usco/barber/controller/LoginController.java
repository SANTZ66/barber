package com.usco.barber.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Tag(name = "Autenticación Web", description = "Controlador para el formulario de login web")
public class LoginController {

    @Operation(
            summary = "Mostrar formulario de login",
            description = "Muestra el formulario de inicio de sesión web. Si el usuario ya está autenticado, lo redirige a su dashboard"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de login mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "302", description = "Usuario ya autenticado - Redirección a dashboard correspondiente")
    })
    @GetMapping("/login")
    public String login(Authentication auth) {
        if (auth != null && auth.isAuthenticated()) {
            return "redirect:/home";
        }
        return "login"; // Debe corresponder a una plantilla Thymeleaf llamada login.html
    }
}
