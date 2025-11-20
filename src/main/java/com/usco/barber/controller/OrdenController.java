package com.usco.barber.controller;

import com.usco.barber.model.EstadoOrden;
import com.usco.barber.model.Orden;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.CarritoService;
import com.usco.barber.service.CitaService;
import com.usco.barber.service.OrdenService;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Controller
@RequestMapping("/ordenes")
@Tag(name = "Gestión de Órdenes", description = "Operaciones para gestionar órdenes de servicios y citas")
@SecurityRequirement(name = "bearerAuth")
public class OrdenController {

    @Autowired
    private OrdenService ordenService;

    @Autowired
    private CarritoService carritoService;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private CitaService citaService;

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
            summary = "Listar órdenes del cliente",
            description = "Muestra todas las órdenes del cliente autenticado, ordenadas por fecha de creación"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de órdenes obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/lista")
    public String listarOrdenes(Model model, Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            List<Orden> ordenes = ordenService.obtenerOrdenesPorCliente(cliente);
            model.addAttribute("ordenes", ordenes);
            return "ordenes/lista";
        } catch (Exception e) {
            model.addAttribute("error", "Error al cargar las órdenes: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Ver detalle de orden",
            description = "Muestra el detalle completo de una orden específica, incluyendo servicios, cita y estado de pago"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Detalle de orden mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "302", description = "Redirección al procesamiento de pago si se solicita"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para ver esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/{id}")
    public String verOrden(
            @Parameter(description = "ID de la orden", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "Indica si se debe redirigir al pago", example = "true")
            @RequestParam(required = false) Boolean pago,
            Model model,
            Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);

            // Cargar la orden completa con sus relaciones (incluyendo pago)
            Orden orden = ordenService.obtenerOrdenConPago(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al cliente
            if (!orden.getCliente().getId().equals(cliente.getId())) {
                model.addAttribute("error", "No tienes permiso para ver esta orden");
                return "error403";
            }

            model.addAttribute("orden", orden);

            // Si se solicita ir al pago y la orden está pendiente
            if (Boolean.TRUE.equals(pago) && orden.getEstado() == EstadoOrden.PENDIENTE) {
                return "redirect:/pagos/procesar/" + id;
            }

            return "ordenes/detalle";
        } catch (Exception e) {
            model.addAttribute("error", "Error al cargar la orden: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Mostrar página de checkout",
            description = "Muestra la página de checkout donde el cliente puede seleccionar barbero, fecha y hora para finalizar su orden"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Página de checkout mostrada exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "302", description = "Redirección al carrito si está vacío"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/checkout")
    public String mostrarCheckout(Model model, Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);

            // Verificar que el carrito no esté vacío
            if (carritoService.obtenerCarritoCliente(cliente).getItems().isEmpty()) {
                model.addAttribute("error", "Tu carrito está vacío. Agrega servicios antes de continuar.");
                return "redirect:/carrito";
            }

            model.addAttribute("carrito", carritoService.obtenerCarritoCliente(cliente));

            // Calcular duración total de servicios para mostrar en la vista
            int duracionTotal = ordenService.calcularDuracionTotalCarrito(
                    carritoService.obtenerCarritoCliente(cliente)
            );
            model.addAttribute("duracionTotal", duracionTotal);

            // Obtener barberos activos para el paso 1
            List<Usuario> barberos = usuarioService.obtenerBarberosActivosConImagenes();
            model.addAttribute("barberos", barberos);

            return "ordenes/checkout";
        } catch (Exception e) {
            model.addAttribute("error", "Error al cargar el checkout: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Crear nueva orden",
            description = "Crea una nueva orden con los servicios del carrito, agenda la cita correspondiente y procede al pago"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Orden creada exitosamente - Redirección al pago"),
            @ApiResponse(responseCode = "400", description = "Error de validación - Carrito vacío o datos inválidos"),
            @ApiResponse(responseCode = "409", description = "Conflicto - Horario no disponible"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/crear")
    public String crearOrden(
            @Parameter(description = "ID del barbero seleccionado (0 para cualquier barbero disponible)", required = true, example = "1")
            @RequestParam(value = "barberoId", required = true) Long barberoId,
            @Parameter(description = "Fecha de la cita", required = true, example = "2024-01-15")
            @RequestParam(value = "fecha", required = true) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "Hora de la cita en formato HH:mm", required = true, example = "09:00")
            @RequestParam(value = "hora", required = true) String hora,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);

            // Verificar que el carrito no esté vacío
            if (carritoService.obtenerCarritoCliente(cliente).getItems().isEmpty()) {
                redirectAttributes.addFlashAttribute("error", "Tu carrito está vacío. Agrega servicios antes de continuar.");
                return "redirect:/carrito";
            }

            // Convertir la hora de string a LocalTime
            LocalTime horaFormateada = LocalTime.parse(hora, DateTimeFormatter.ofPattern("HH:mm"));

            // Si se seleccionó "cualquier barbero" (id=0), asignar uno disponible
            if (barberoId == 0) {
                // Obtener un barbero disponible para la fecha y hora
                List<Usuario> barberosDisponibles = citaService.obtenerBarberosDisponibles(fecha, horaFormateada);

                if (barberosDisponibles.isEmpty()) {
                    throw new IllegalStateException("No hay barberos disponibles para la fecha y hora seleccionadas");
                }

                // Tomar el primer barbero disponible
                barberoId = barberosDisponibles.get(0).getId();
            }

            // Crear orden con cita integrada
            Orden orden = ordenService.crearOrdenConCita(cliente, barberoId, fecha, horaFormateada);

            redirectAttributes.addFlashAttribute("mensaje", "Orden y cita creadas correctamente");
            redirectAttributes.addFlashAttribute("ordenId", orden.getId());
            return "redirect:/ordenes/" + orden.getId() + "?pago=true";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al crear la orden: " + e.getMessage());
            return "redirect:/carrito";
        }
    }

    @Operation(
            summary = "Cancelar orden",
            description = "Cancela una orden específica del cliente. Solo se pueden cancelar órdenes en estado PENDIENTE o CONFIRMADA"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Orden cancelada exitosamente - Redirección a lista de órdenes"),
            @ApiResponse(responseCode = "400", description = "La orden no puede ser cancelada (estado inválido)"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para cancelar esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @PostMapping("/{id}/cancelar")
    public String cancelarOrden(
            @Parameter(description = "ID de la orden a cancelar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);

            // Cargar la orden con sus relaciones
            Orden orden = ordenService.obtenerOrdenPorId(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al cliente
            if (!orden.getCliente().getId().equals(cliente.getId())) {
                redirectAttributes.addFlashAttribute("error", "No tienes permiso para cancelar esta orden");
                return "redirect:/ordenes";
            }

            ordenService.cancelarOrden(id);
            redirectAttributes.addFlashAttribute("mensaje", "Orden cancelada correctamente");
            return "redirect:/ordenes";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al cancelar la orden: " + e.getMessage());
            return "redirect:/ordenes";
        }
    }
}
