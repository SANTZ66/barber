package com.usco.barber.controller;

import com.usco.barber.model.*;
import com.usco.barber.service.OrdenService;
import com.usco.barber.service.PagoService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.*;
import io.swagger.v3.oas.annotations.parameters.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.tags.*;
import io.swagger.v3.oas.annotations.security.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Controller
@RequestMapping("/admin/ordenes")
@Tag(name = "💳 Admin - Órdenes", description = "Gestión administrativa de órdenes y pagos del sistema")
@SecurityRequirement(name = "session")
public class AdminOrdenController {

    @Autowired
    private OrdenService ordenService;

    @Autowired
    private PagoService pagoService;

    @Operation(
            summary = "📋 Listar órdenes con filtros",
            description = "Muestra una lista de órdenes con múltiples opciones de filtrado: " +
                    "por fecha específica, rango de fechas, número de orden o período (hoy, semana, mes). " +
                    "Incluye información de cliente, barbero, servicios y estado de pago.",
            tags = {"Consultas", "Filtros"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Lista de órdenes obtenida exitosamente",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Vista HTML con lista de órdenes filtradas")
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ Formato de fecha inválido - Use YYYY-MM-DD",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "🚫 Acceso denegado - Requiere permisos de administrador",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor",
                    content = @Content(mediaType = "text/html")
            )
    })
    @GetMapping
    public String listarOrdenes(
            @Parameter(
                    description = "Filtro de tiempo predefinido",
                    example = "hoy",
                    schema = @Schema(
                            type = "string",
                            allowableValues = {"hoy", "semana", "mes"},
                            description = "Filtros rápidos de tiempo"
                    )
            )
            @RequestParam(required = false) String filtro,

            @Parameter(
                    description = "Fecha de inicio para filtro de rango (formato: YYYY-MM-DD)",
                    example = "2024-01-01",
                    schema = @Schema(type = "string", format = "date")
            )
            @RequestParam(required = false) String fechaInicio,

            @Parameter(
                    description = "Fecha de fin para filtro de rango (formato: YYYY-MM-DD)",
                    example = "2024-12-31",
                    schema = @Schema(type = "string", format = "date")
            )
            @RequestParam(required = false) String fechaFin,

            @Parameter(
                    description = "Número de orden específico para búsqueda exacta",
                    example = "ORD-001-2024",
                    schema = @Schema(type = "string", pattern = "^ORD-\\d{3}-\\d{4}$")
            )
            @RequestParam(required = false) String numeroOrden,

            @Parameter(hidden = true) Model model) {

        List<Orden> ordenes;

        // Búsqueda por número de orden (tiene prioridad sobre otros filtros)
        if (numeroOrden != null && !numeroOrden.isEmpty()) {
            ordenes = ordenService.buscarPorNumeroOrden(numeroOrden);
            model.addAttribute("numeroOrden", numeroOrden);
        }
        // Filtrar por "Hoy"
        else if ("hoy".equals(filtro)) {
            LocalDate hoy = LocalDate.now();
            ordenes = ordenService.obtenerOrdenesPorFechaCita(hoy);
            model.addAttribute("filtroActivo", "hoy");
        }
        // Filtrar por rango de fechas
        else if (fechaInicio != null && !fechaInicio.isEmpty() && fechaFin != null && !fechaFin.isEmpty()) {
            try {
                LocalDate inicio = LocalDate.parse(fechaInicio);
                LocalDate fin = LocalDate.parse(fechaFin);

                // Convertir a LocalDateTime para incluir todo el día final
                LocalDateTime inicioDateTime = inicio.atStartOfDay();
                LocalDateTime finDateTime = fin.plusDays(1).atStartOfDay();

                ordenes = ordenService.obtenerOrdenesPorRangoFechaCreacion(inicioDateTime, finDateTime);

                model.addAttribute("filtroActivo", "fecha");
                model.addAttribute("fechaInicio", fechaInicio);
                model.addAttribute("fechaFin", fechaFin);
            } catch (Exception e) {
                ordenes = ordenService.obtenerTodasLasOrdenes();
                model.addAttribute("error", "Formato de fecha inválido. Use YYYY-MM-DD");
            }
        }
        // Mostrar todas las órdenes
        else {
            ordenes = ordenService.obtenerTodasLasOrdenes();
        }

        model.addAttribute("ordenes", ordenes);
        return "admin/ordenes/lista";
    }

    @Operation(
            summary = "🔍 Ver detalle de orden",
            description = "Muestra información completa de una orden específica incluyendo: " +
                    "datos del cliente y barbero, servicios contratados, detalles de pago, " +
                    "historial de estados y opciones de gestión administrativa.",
            tags = {"Detalles"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Detalle de orden obtenido exitosamente",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Vista HTML con detalle completo de la orden")
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Orden no encontrada en el sistema",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Página de error 404")
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "🚫 Acceso denegado - Requiere permisos de administrador"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @GetMapping("/{id}")
    public String verOrden(
            @Parameter(
                    description = "ID único de la orden",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) Model model) {

        Optional<Orden> ordenOpt = ordenService.obtenerOrdenConPago(id);

        if (ordenOpt.isEmpty()) {
            model.addAttribute("error", "Orden no encontrada");
            return "error/404";
        }

        Orden orden = ordenOpt.get();

        // Asegurarse de que los teléfonos estén cargados (si usas lazy loading)
        if (orden.getCliente() != null && orden.getCliente().getTelefonos() != null) {
            orden.getCliente().getTelefonos().size(); // Forzar la carga de teléfonos
        }

        model.addAttribute("orden", orden);
        model.addAttribute("estadosOrden", EstadoOrden.values());
        model.addAttribute("estadosPago", EstadoPago.values());

        return "admin/ordenes/detalle";
    }

    @Operation(
            summary = "🔄 Actualizar estado de orden",
            description = "Cambia el estado de una orden en el flujo de trabajo: " +
                    "PENDIENTE → EN_PROCESO → COMPLETADA o CANCELADA. " +
                    "Cada cambio puede activar notificaciones automáticas.",
            tags = {"Estado", "Flujo de Trabajo"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Estado actualizado exitosamente"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Orden no encontrada"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ Estado inválido o transición no permitida",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "⚠️ Conflicto - La orden ya tiene ese estado"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/{id}/actualizar-estado")
    public String actualizarEstadoOrden(
            @Parameter(
                    description = "ID único de la orden",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(
                    description = "Nuevo estado de la orden",
                    required = true,
                    schema = @Schema(
                            implementation = EstadoOrden.class,
                            description = "Estado válido del flujo de trabajo"
                    )
            )
            @RequestParam EstadoOrden estado,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {

        try {
            ordenService.actualizarEstadoOrden(id, estado);
            redirectAttributes.addFlashAttribute("mensaje",
                    "Estado de orden actualizado correctamente a: " + estado.name());
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error",
                    "Error al actualizar el estado: " + e.getMessage());
        }

        return "redirect:/admin/ordenes/" + id;
    }

    @Operation(
            summary = "💳 Actualizar estado de pago",
            description = "Modifica el estado del pago asociado a una orden: " +
                    "PENDIENTE → COMPLETADO, FALLIDO o REEMBOLSADO. " +
                    "Los reembolsos cancelan automáticamente la orden.",
            tags = {"Pagos", "Estado"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Estado de pago actualizado exitosamente"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Pago no encontrado"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ Estado de pago inválido o transición no permitida"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "⚠️ El pago ya tiene ese estado"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/{id}/actualizar-pago")
    public String actualizarEstadoPago(
            @Parameter(
                    description = "ID único de la orden",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(
                    description = "ID único del pago a actualizar",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @RequestParam Long pagoId,

            @Parameter(
                    description = "Nuevo estado del pago",
                    required = true,
                    schema = @Schema(
                            implementation = EstadoPago.class,
                            description = "Estado válido del pago"
                    )
            )
            @RequestParam EstadoPago estadoPago,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {

        try {
            pagoService.actualizarEstadoPago(pagoId, estadoPago);

            // Si el pago se marca como reembolsado, también actualizar la orden
            if (estadoPago == EstadoPago.REEMBOLSADO) {
                ordenService.actualizarEstadoOrden(id, EstadoOrden.CANCELADA);
                redirectAttributes.addFlashAttribute("mensaje",
                        "Pago reembolsado y orden cancelada automáticamente");
            } else {
                redirectAttributes.addFlashAttribute("mensaje",
                        "Estado de pago actualizado correctamente a: " + estadoPago.name());
            }
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error",
                    "Error al actualizar el estado del pago: " + e.getMessage());
        }

        return "redirect:/admin/ordenes/" + id;
    }

    @Operation(
            summary = "❌ Cancelar orden",
            description = "Cancela una orden específica y actualiza su estado. " +
                    "Esta acción puede afectar el estado del pago asociado y " +
                    "liberar la disponibilidad del barbero en la fecha programada.",
            tags = {"Cancelación"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Orden cancelada exitosamente"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Orden no encontrada"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ La orden no puede ser cancelada en su estado actual"
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "⚠️ La orden ya está cancelada"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/{id}/cancelar")
    public String cancelarOrden(
            @Parameter(
                    description = "ID único de la orden a cancelar",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {

        try {
            ordenService.cancelarOrden(id);
            redirectAttributes.addFlashAttribute("mensaje",
                    "Orden cancelada correctamente. Se ha liberado la disponibilidad del barbero.");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error",
                    "Error al cancelar la orden: " + e.getMessage());
        }

        return "redirect:/admin/ordenes/" + id;
    }
}
