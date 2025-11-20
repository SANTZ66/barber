package com.usco.barber.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

import java.util.Collection;

@Controller
@Tag(name = "Redirección por Rol", description = "Controlador para redireccionar usuarios según su rol con logging detallado")
@SecurityRequirement(name = "bearerAuth")
public class RedirectController {

    private static final Logger logger = LoggerFactory.getLogger(RedirectController.class);

    @Operation(
            summary = "Redirección basada en roles",
            description = "Redirige a los usuarios autenticados a su dashboard correspondiente según su rol específico. Incluye logging detallado para depuración"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Redirección exitosa según el rol del usuario"),
            @ApiResponse(responseCode = "302", description = "Redirección al login si no está autenticado"),
            @ApiResponse(responseCode = "302", description = "Redirección a página principal si no tiene rol reconocido"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/redirect")
    public String redirectBasedOnRole(Authentication authentication) {
        if (authentication == null) {
            logger.error("Authentication object is null");
            return "redirect:/login";
        }

        logger.info("Usuario autenticado: {}", authentication.getName());
        Collection<? extends GrantedAuthority> authorities = authentication.getAuthorities();

        // Imprime todos los roles para depuración
        authorities.forEach(auth -> logger.info("Rol detectado: {}", auth.getAuthority()));

        for (GrantedAuthority authority : authorities) {
            String role = authority.getAuthority();
            logger.info("Verificando rol: {}", role);

            switch (role) {
                case "ROLE_ADMIN":
                    logger.info("Redirigiendo a admin dashboard");
                    return "redirect:/admin/dashboard";
                case "ROLE_BARBERO":
                    logger.info("Redirigiendo a barbero dashboard");
                    return "redirect:/barbero/dashboard";
                case "ROLE_CLIENTE":
                    logger.info("Redirigiendo a cliente dashboard");
                    return "redirect:/cliente/dashboard";
            }
        }

        // Si no tiene ningún rol específico
        logger.warn("Usuario sin rol específico reconocido: {}", authentication.getName());
        return "redirect:/";
    }
}
