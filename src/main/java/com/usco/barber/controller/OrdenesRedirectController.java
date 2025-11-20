package com.usco.barber.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Tag(name = "Redirección de Órdenes", description = "Redirige a la vista de órdenes correspondiente según el rol del usuario")
@SecurityRequirement(name = "bearerAuth")
public class OrdenesRedirectController {

    @Operation(
            summary = "Redirección inteligente a órdenes",
            description = "Redirige al usuario a la vista de órdenes apropiada según su rol: Admin ve todas las órdenes, Barbero ve sus órdenes asignadas, Cliente ve sus órdenes"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Redirección exitosa según el rol del usuario"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Usuario sin rol válido")
    })
    @GetMapping("/ordenes")
    public String redirectOrdenes(Authentication authentication) {
        if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"))) {
            return "redirect:/admin/ordenes";
        } else if (authentication.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_BARBERO"))) {
            return "redirect:/barbero/mis-ordenes";
        } else {
            return "redirect:/ordenes/lista";
        }
    }
}
