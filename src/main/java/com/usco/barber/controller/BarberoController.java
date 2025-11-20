package com.usco.barber.controller;

import com.usco.barber.model.*;
import com.usco.barber.repository.UsuarioRepository;
import com.usco.barber.service.CitaService;
import com.usco.barber.service.OrdenService;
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
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Controller
@RequestMapping("/barbero")
@Tag(name = "Panel del Barbero", description = "Operaciones para barberos autenticados")
@SecurityRequirement(name = "bearerAuth")
public class BarberoController {

    @Autowired
    private OrdenService ordenService;

    @Autowired
    private CitaService citaService;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Operation(
            summary = "Dashboard del barbero",
            description = "Muestra el panel principal del barbero con información general"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Dashboard cargado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de barbero")
    })
    @GetMapping("/dashboard")
    public String dashboard() {
        return "barbero/dashboard";
    }

    @Operation(
            summary = "Ver mis órdenes",
            description = "Muestra las órdenes asignadas al barbero, con filtros por fecha y estado"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de órdenes obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de barbero")
    })
    @GetMapping("/mis-ordenes")
    public String mostrarMisOrdenes(
            @Parameter(description = "Fecha para filtrar las órdenes (formato: YYYY-MM-DD)", example = "2024-01-15")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "Estado de la orden para filtrar", example = "PENDIENTE")
            @RequestParam(required = false) String estado,
            Authentication authentication,
            Model model) {

        String correoUsuario = authentication.getName();
        Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

        // Si no se especifica fecha, usar la fecha actual
        if (fecha == null) {
            fecha = LocalDate.now();
        }

        // Obtener las citas del barbero para la fecha seleccionada
        List<Cita> citas = citaService.obtenerCitasPorFechaYBarbero(fecha, barbero);

        // Obtener las órdenes asociadas a estas citas
        List<Orden> ordenes = new ArrayList<>();

        for (Cita cita : citas) {
            // Obtener órdenes asociadas a esta cita - incluir todos los estados
            List<EstadoOrden> estadosActivos = Arrays.asList(
                    EstadoOrden.PENDIENTE, EstadoOrden.PAGADA, EstadoOrden.COMPLETADA, EstadoOrden.CANCELADA
            );

            // Usar el repositorio de órdenes para buscar por cita y estados
            List<Orden> ordenesParaCita = ordenService.obtenerOrdenesPorCita(cita, estadosActivos);
            ordenes.addAll(ordenesParaCita);
        }

        // Filtrar por estado si se especifica
        if (estado != null && !estado.isEmpty()) {
            try {
                EstadoOrden estadoEnum = EstadoOrden.valueOf(estado);
                ordenes = ordenes.stream()
                        .filter(o -> o.getEstado() == estadoEnum)
                        .collect(Collectors.toList());
            } catch (IllegalArgumentException e) {
                // Si el estado no es válido, ignorarlo
            }
        }

        model.addAttribute("ordenes", ordenes);
        model.addAttribute("fechaSeleccionada", fecha);
        model.addAttribute("estado", estado);
        model.addAttribute("estadosOrden", EstadoOrden.values());
        return "barbero/mis-ordenes";
    }

    @Operation(
            summary = "Iniciar servicio",
            description = "Cambia el estado de una orden de PENDIENTE a PAGADA para iniciar el servicio"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio iniciado exitosamente - Redirección a mis órdenes"),
            @ApiResponse(responseCode = "400", description = "La orden no está en estado válido para iniciar"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para modificar esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada")
    })
    @PostMapping("/iniciar-servicio/{id}")
    public String iniciarServicio(
            @Parameter(description = "ID de la orden a iniciar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            String correoUsuario = authentication.getName();
            Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            // Obtener la orden
            Orden orden = ordenService.obtenerOrdenPorId(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al barbero
            if (orden.getBarbero() == null || !orden.getBarbero().getId().equals(barbero.getId())) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "No tienes permiso para modificar esta orden");
                return "redirect:/barbero/mis-ordenes";
            }

            // Verificar que la orden está en estado PENDIENTE
            if (orden.getEstado() != EstadoOrden.PENDIENTE) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "Solo se pueden iniciar órdenes que estén en estado PENDIENTE");
                return "redirect:/barbero/mis-ordenes";
            }

            // Actualizar el estado de la orden a PAGADA
            ordenService.actualizarEstadoOrden(id, EstadoOrden.PAGADA);
            redirectAttributes.addFlashAttribute("mensajeExito",
                    "La orden ha sido iniciada correctamente");

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al iniciar la orden: " + e.getMessage());
        }

        return "redirect:/barbero/mis-ordenes";
    }

    @Operation(
            summary = "Completar servicio",
            description = "Cambia el estado de una orden de PAGADA a COMPLETADA al finalizar el servicio"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio completado exitosamente - Redirección a mis órdenes"),
            @ApiResponse(responseCode = "400", description = "La orden no está en estado válido para completar"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para modificar esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada")
    })
    @PostMapping("/completar-servicio/{id}")
    public String completarServicio(
            @Parameter(description = "ID de la orden a completar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            String correoUsuario = authentication.getName();
            Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            // Obtener la orden
            Orden orden = ordenService.obtenerOrdenPorId(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al barbero
            if (orden.getBarbero() == null || !orden.getBarbero().getId().equals(barbero.getId())) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "No tienes permiso para modificar esta orden");
                return "redirect:/barbero/mis-ordenes";
            }

            // Verificar que la orden está en estado PAGADA
            if (orden.getEstado() != EstadoOrden.PAGADA) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "Solo se pueden completar órdenes que estén en estado PAGADA");
                return "redirect:/barbero/mis-ordenes";
            }

            // Actualizar el estado de la orden a COMPLETADA
            ordenService.actualizarEstadoOrden(id, EstadoOrden.COMPLETADA);
            redirectAttributes.addFlashAttribute("mensajeExito",
                    "La orden ha sido completada correctamente");

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al completar la orden: " + e.getMessage());
        }

        return "redirect:/barbero/mis-ordenes";
    }

    @Operation(
            summary = "Completar orden (alias)",
            description = "Método alternativo para completar una orden - redirige a completarServicio"
    )
    @PostMapping("/completar-orden/{id}")
    public String completarOrden(
            @Parameter(description = "ID de la orden a completar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        return completarServicio(id, authentication, redirectAttributes);
    }

    @Operation(
            summary = "Cancelar orden",
            description = "Cancela una orden y su cita asociada. Solo se pueden cancelar órdenes no completadas"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Orden cancelada exitosamente - Redirección a mis órdenes"),
            @ApiResponse(responseCode = "400", description = "La orden no puede ser cancelada en su estado actual"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para cancelar esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada")
    })
    @PostMapping("/cancelar-orden/{id}")
    public String cancelarOrden(
            @Parameter(description = "ID de la orden a cancelar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            String correoUsuario = authentication.getName();
            Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            // Obtener la orden
            Orden orden = ordenService.obtenerOrdenPorId(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al barbero
            if (orden.getBarbero() == null || !orden.getBarbero().getId().equals(barbero.getId())) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "No tienes permiso para cancelar esta orden");
                return "redirect:/barbero/mis-ordenes";
            }

            // Verificar que la orden está en un estado que permite cancelación
            if (orden.getEstado() == EstadoOrden.COMPLETADA || orden.getEstado() == EstadoOrden.CANCELADA) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "No se puede cancelar una orden que ya está " + orden.getEstado());
                return "redirect:/barbero/mis-ordenes";
            }

            // Cancelar la orden (esto también cancelará la cita asociada)
            ordenService.cancelarOrden(id);
            redirectAttributes.addFlashAttribute("mensajeExito",
                    "La orden ha sido cancelada correctamente");

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al cancelar la orden: " + e.getMessage());
        }

        return "redirect:/barbero/mis-ordenes";
    }

    @Operation(
            summary = "Ver detalle de orden",
            description = "Muestra información detallada de una orden específica del barbero"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Detalle de orden obtenido exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para ver esta orden"),
            @ApiResponse(responseCode = "404", description = "Orden no encontrada")
    })
    @GetMapping("/detalle-orden/{id}")
    public String detalleOrden(
            @Parameter(description = "ID de la orden", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            Model model,
            RedirectAttributes redirectAttributes) {
        try {
            String correoUsuario = authentication.getName();
            Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            // Obtener la orden con toda su información
            Orden orden = ordenService.obtenerOrdenConPago(id)
                    .orElseThrow(() -> new IllegalArgumentException("Orden no encontrada"));

            // Verificar que la orden pertenece al barbero
            if (orden.getBarbero() == null || !orden.getBarbero().getId().equals(barbero.getId())) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "No tienes permiso para ver esta orden");
                return "redirect:/barbero/mis-ordenes";
            }

            model.addAttribute("orden", orden);
            return "barbero/detalle-orden";

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al obtener la orden: " + e.getMessage());
            return "redirect:/barbero/mis-ordenes";
        }
    }

    @Operation(
            summary = "Ver historial de órdenes",
            description = "Muestra el historial de órdenes completadas del barbero con estadísticas y filtros por fecha"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Historial obtenido exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de barbero")
    })
    @GetMapping("/historial")
    public String historial(
            @Parameter(description = "Fecha de inicio del período (formato: YYYY-MM-DD)", example = "2024-01-01")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaDesde,
            @Parameter(description = "Fecha de fin del período (formato: YYYY-MM-DD)", example = "2024-12-31")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fechaHasta,
            Model model,
            Authentication authentication) {

        String correoUsuario = authentication.getName();
        Usuario barbero = usuarioRepository.findByCorreo(correoUsuario)
                .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

        // Si no se especifican fechas, usar el mes actual
        if (fechaDesde == null) {
            fechaDesde = LocalDate.now().withDayOfMonth(1);
        }
        if (fechaHasta == null) {
            fechaHasta = LocalDate.now();
        }

        // Obtener todas las citas del barbero en ese rango de fechas
        List<Cita> citas = new ArrayList<>();
        for (Cita cita : citaService.obtenerCitasBarbero(barbero)) {
            LocalDate fechaCita = cita.getFecha();
            if (!fechaCita.isBefore(fechaDesde) && !fechaCita.isAfter(fechaHasta)) {
                citas.add(cita);
            }
        }

        // Obtener las órdenes completadas asociadas a estas citas
        List<Orden> ordenesCompletadas = new ArrayList<>();
        for (Cita cita : citas) {
            List<Orden> ordenesParaCita = ordenService.obtenerOrdenesPorCita(
                    cita, Arrays.asList(EstadoOrden.COMPLETADA)
            );
            ordenesCompletadas.addAll(ordenesParaCita);
        }

        // Calcular estadísticas
        int totalServicios = ordenesCompletadas.stream()
                .mapToInt(o -> o.getItems().size())
                .sum();

        long totalClientes = ordenesCompletadas.stream()
                .map(o -> o.getCliente().getId())
                .distinct()
                .count();

        double ingresoTotal = ordenesCompletadas.stream()
                .mapToDouble(o -> o.getTotal().doubleValue())
                .sum();

        model.addAttribute("ordenes", ordenesCompletadas);
        model.addAttribute("fechaDesde", fechaDesde);
        model.addAttribute("fechaHasta", fechaHasta);
        model.addAttribute("totalServicios", totalServicios);
        model.addAttribute("totalClientes", totalClientes);
        model.addAttribute("ingresoTotal", ingresoTotal);

        return "barbero/historial";
    }
}
