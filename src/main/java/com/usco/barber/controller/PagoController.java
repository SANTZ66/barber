package com.usco.barber.controller;

import com.usco.barber.model.*;
import com.usco.barber.service.OrdenService;
import com.usco.barber.service.PagoService;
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
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDateTime;
import java.util.UUID;

@Controller
@RequestMapping("/pagos")
@Tag(name = "Procesamiento de Pagos", description = "Operaciones para procesar pagos de órdenes y confirmaciones")
@SecurityRequirement(name = "bearerAuth")
public class PagoController {

    @Autowired
    private PagoService pagoService;

    @Autowired
    private OrdenService ordenService;

    @Autowired
    private UsuarioService usuarioService;

    private Usuario obtenerUsuarioActual(Authentication authentication) {
        // Verificar si la autenticación es nula
        if (authentication == null) {
            authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication == null || !authentication.isAuthenticated()) {
                throw new IllegalStateException("Usuario no autenticado");
            }
        }

        // Verificación adicional para detectar "anonymousUser"
        if (authentication.getPrincipal() instanceof String &&
                "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Usuario no autenticado (anonymousUser)");
        }

        if (authentication.getPrincipal() instanceof Usuario) {
            return (Usuario) authentication.getPrincipal();
        } else {
            String username = authentication.getName();
            return usuarioService.obtenerUsuarioPorCorreo(username);
        }
    }

    @Operation(
            summary = "Mostrar formulario de pago",
            description = "Muestra el formulario para procesar el pago de una orden pendiente con diferentes métodos de pago disponibles"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de pago mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para procesar esta orden o la orden no está pendiente"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/procesar/{ordenId}")
    public String mostrarFormularioPago(
            @Parameter(description = "ID de la orden a pagar", required = true, example = "1")
            @PathVariable Long ordenId,
            Model model,
            Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Orden orden = ordenService.obtenerOrdenPorId(ordenId)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al cliente
            if (!orden.getCliente().getId().equals(cliente.getId())) {
                model.addAttribute("error", "No tienes permiso para procesar esta orden");
                return "error403";
            }

            // Verificar que la orden esté pendiente
            if (orden.getEstado() != EstadoOrden.PENDIENTE) {
                model.addAttribute("error", "Esta orden no está pendiente de pago");
                return "error403";
            }

            model.addAttribute("orden", orden);
            return "pagos/procesar";
        } catch (Exception e) {
            model.addAttribute("error", "Error al procesar el pago: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Simular procesamiento de pago",
            description = "Simula el procesamiento de un pago para una orden. En un entorno real, esto se integraría con una pasarela de pagos"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Pago procesado exitosamente - Redirección a confirmación"),
            @ApiResponse(responseCode = "400", description = "Error en el procesamiento del pago"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para procesar esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @PostMapping("/simular/{ordenId}")
    public String simularPago(
            @Parameter(description = "ID de la orden a pagar", required = true, example = "1")
            @PathVariable Long ordenId,
            @Parameter(description = "Método de pago seleccionado", required = true, example = "TARJETA_CREDITO")
            @RequestParam String metodoPago,
            RedirectAttributes redirectAttributes,
            Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Orden orden = ordenService.obtenerOrdenPorId(ordenId)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al cliente
            if (!orden.getCliente().getId().equals(cliente.getId())) {
                redirectAttributes.addFlashAttribute("error", "No tienes permiso para procesar esta orden");
                return "redirect:/ordenes";
            }

            // Generar una referencia única para el pago
            String referenciaPago = "REF-" + UUID.randomUUID().toString().substring(0, 8);

            // Registrar el pago como APROBADO (simulación)
            pagoService.registrarPago(
                    ordenId,
                    referenciaPago,
                    orden.getTotal(),
                    EstadoPago.APROBADO,
                    metodoPago,
                    "Pago simulado por " + metodoPago + " en " + LocalDateTime.now()
            );

            redirectAttributes.addFlashAttribute("mensaje", "Reserva confirmada correctamente");
            return "redirect:/pagos/confirmacion/" + ordenId;
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al procesar el pago: " + e.getMessage());
            return "redirect:/pagos/procesar/" + ordenId;
        }
    }

    @Operation(
            summary = "Mostrar confirmación de pago",
            description = "Muestra la página de confirmación con los detalles del pago procesado y la información de la cita"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Confirmación de pago mostrada exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para ver esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/confirmacion/{ordenId}")
    public String mostrarConfirmacion(
            @Parameter(description = "ID de la orden pagada", required = true, example = "1")
            @PathVariable Long ordenId,
            Model model,
            Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Orden orden = ordenService.obtenerOrdenPorId(ordenId)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al cliente
            if (!orden.getCliente().getId().equals(cliente.getId())) {
                model.addAttribute("error", "No tienes permiso para ver esta orden");
                return "error403";
            }

            model.addAttribute("orden", orden);
            pagoService.obtenerPagoPorOrden(ordenId).ifPresent(pago -> {
                model.addAttribute("pago", pago);
            });

            return "pagos/confirmacion";
        } catch (Exception e) {
            model.addAttribute("error", "Error al mostrar la confirmación: " + e.getMessage());
            return "error403";
        }
    }
}
