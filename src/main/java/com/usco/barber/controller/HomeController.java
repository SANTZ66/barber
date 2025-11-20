package com.usco.barber.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Tag(name = "Navegación Principal", description = "Controlador para la navegación principal y redirecciones por rol")
public class HomeController {

    @Operation(
            summary = "Página de inicio",
            description = "Muestra la página principal de la aplicación para usuarios no autenticados"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Página de inicio cargada exitosamente",
                    content = @Content(mediaType = "text/html"))
    })
    @GetMapping("/")
    public String index() {
        return "index";
    }

    @Operation(
            summary = "Redirección por rol",
            description = "Redirige a los usuarios autenticados a su dashboard correspondiente según su rol"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Redirección exitosa según el rol del usuario"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Usuario sin rol válido")
    })
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/home")
    public String home(Authentication authentication) {
        if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))) {
            return "redirect:/admin/dashboard";
        } else if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_BARBERO"))) {
            return "redirect:/barbero/dashboard";
        } else {
            return "redirect:/cliente/home";
        }
    }
}
