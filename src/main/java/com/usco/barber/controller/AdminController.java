package com.usco.barber.controller;

import com.usco.barber.model.Cita;
import com.usco.barber.model.Orden;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.CitaService;
import com.usco.barber.service.OrdenService;
import com.usco.barber.service.UsuarioService;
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

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Controller
@RequestMapping("/admin")
@Tag(name = "📊 Panel de Administración", description = "Dashboard y operaciones principales del sistema administrativo")
@SecurityRequirement(name = "session")
public class AdminController {

    private static final Logger logger = LoggerFactory.getLogger(AdminController.class);

    @Autowired
    private CitaService citaService;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private OrdenService ordenService;

    @Operation(
            summary = "📊 Dashboard administrativo",
            description = "Muestra el panel principal con métricas y estadísticas en tiempo real: " +
                    "total de citas, barberos activos, clientes registrados, órdenes del día y KPIs generales.",
            tags = {"Dashboard"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Dashboard cargado exitosamente con todas las métricas",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Vista HTML del dashboard administrativo")
                    )
            ),
            @ApiResponse(
                    responseCode = "403",
                    description = "🚫 Acceso denegado - Requiere permisos de administrador",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor - Problema al cargar métricas",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Página de error 500")
                    )
            )
    })
    @GetMapping("/dashboard")
    public String dashboard(Model model) {
        try {
            // Estadísticas para el dashboard
            model.addAttribute("totalCitas", citaService.contarTodasLasCitas());
            model.addAttribute("totalBarberos", usuarioService.contarBarberos());
            model.addAttribute("totalClientes", usuarioService.contarClientes());
            model.addAttribute("citasHoy", citaService.contarCitasHoy());

            // Agregar estadísticas de órdenes
            model.addAttribute("totalOrdenes", ordenService.contarTodasLasOrdenes());
            model.addAttribute("ordenesHoy", ordenService.contarOrdenesHoy());

            return "admin/dashboard";
        } catch (Exception e) {
            logger.error("Error en dashboard: ", e);
            model.addAttribute("error", "Error al cargar el dashboard: " + e.getMessage());
            return "error/500";
        }
    }

    @Operation(
            summary = "👨‍💼 Ver detalle de barbero",
            description = "Muestra información detallada de un barbero específico incluyendo: " +
                    "datos personales, historial de citas, estadísticas de rendimiento y estado actual.",
            tags = {"Detalles"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Detalle del barbero obtenido exitosamente",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Barbero no encontrado en el sistema",
                    content = @Content(mediaType = "text/html")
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
    @GetMapping("/barberos/{id}")
    public String verDetalleBarbero(
            @Parameter(
                    description = "ID único del barbero",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) Model model) {
        try {
            Usuario barbero = usuarioService.obtenerUsuarioPorId(id);
            List<Cita> citasBarbero = citaService.obtenerCitasBarbero(barbero);
            model.addAttribute("barbero", barbero);
            model.addAttribute("citas", citasBarbero);
            return "admin/detalle-barbero";
        } catch (Exception e) {
            logger.error("Error al ver detalle de barbero: ", e);
            model.addAttribute("error", "Error al cargar los detalles del barbero: " + e.getMessage());
            return "error/500";
        }
    }

    @Operation(
            summary = "📅 Listar todas las citas",
            description = "Muestra una lista completa de todas las citas del sistema con filtros " +
                    "y opciones de búsqueda por fecha, barbero, cliente o estado.",
            tags = {"Citas"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Lista de citas obtenida exitosamente",
                    content = @Content(mediaType = "text/html")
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
    @GetMapping("/citas")
    public String listarCitas(Model model) {
        try {
            List<Cita> citas = citaService.obtenerTodasLasCitas();
            model.addAttribute("citas", citas);
            return "admin/citas";
        } catch (Exception e) {
            logger.error("Error al listar citas: ", e);
            model.addAttribute("error", "Error al cargar la lista de citas: " + e.getMessage());
            return "error/500";
        }
    }

    @Operation(
            summary = "❌ Cancelar cita",
            description = "Cancela una cita específica del sistema. Esta acción es irreversible " +
                    "y puede afectar notificaciones automáticas al cliente y barbero.",
            tags = {"Citas"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Cita cancelada exitosamente"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Cita no encontrada"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ La cita no puede ser cancelada en su estado actual"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/citas/{id}/cancelar")
    public String cancelarCita(
            @Parameter(
                    description = "ID único de la cita a cancelar",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {
        try {
            citaService.cancelarCita(id);
            redirectAttributes.addFlashAttribute("mensajeExito", "Cita cancelada exitosamente");
        } catch (Exception e) {
            logger.error("Error al cancelar cita: ", e);
            redirectAttributes.addFlashAttribute("mensajeError", "Error al cancelar la cita: " + e.getMessage());
        }
        return "redirect:/admin/citas";
    }

    @Operation(
            summary = "👥 Listar todos los usuarios",
            description = "Muestra una lista completa de todos los usuarios del sistema " +
                    "(clientes, barberos y administradores) con roles y estados.",
            tags = {"Usuarios"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Lista de usuarios obtenida exitosamente",
                    content = @Content(mediaType = "text/html")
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
    @GetMapping("/usuarios")
    public String listarUsuarios(Model model) {
        try {
            List<Usuario> usuarios = usuarioService.obtenerTodosLosUsuarios();
            model.addAttribute("usuarios", usuarios);
            return "clientes";
        } catch (Exception e) {
            logger.error("Error al listar usuarios: ", e);
            model.addAttribute("error", "Error al cargar la lista de usuarios: " + e.getMessage());
            return "error/500";
        }
    }

    @Operation(
            summary = "🔍 Diagnóstico del sistema",
            description = "Proporciona información técnica de diagnóstico sobre el estado del sistema: " +
                    "conteos de entidades, estado de la base de datos y métricas de rendimiento.",
            tags = {"Diagnóstico"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Información de diagnóstico obtenida exitosamente",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Reporte HTML con información del sistema")
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error en el diagnóstico del sistema",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Mensaje de error del diagnóstico")
                    )
            )
    })
    @GetMapping("/diagnostico")
    @ResponseBody
    public String diagnostico() {
        try {
            StringBuilder info = new StringBuilder();
            info.append("<h2>📊 Diagnóstico del Sistema</h2>");
            info.append("<h3>📈 Estadísticas Generales:</h3>");
            info.append("Total barberos: ").append(usuarioService.contarBarberos()).append("<br>");
            info.append("Total clientes: ").append(usuarioService.contarClientes()).append("<br>");
            info.append("Total citas: ").append(citaService.contarTodasLasCitas()).append("<br>");
            info.append("Citas hoy: ").append(citaService.contarCitasHoy()).append("<br>");

            info.append("<h3>🧔 Lista de Barberos:</h3>");
            List<Usuario> barberos = usuarioService.obtenerTodosBarberos();
            for (Usuario barbero : barberos) {
                info.append("- ID: ").append(barbero.getId())
                        .append(", Nombre: ").append(barbero.getNombre())
                        .append(", Correo: ").append(barbero.getCorreo())
                        .append(", Estado: ").append(barbero.isActivo() ? "✅ Activo" : "❌ Inactivo")
                        .append("<br>");
            }

            return info.toString();
        } catch (Exception e) {
            return "<h2>❌ Error en Diagnóstico</h2>" +
                    "Error: " + e.getMessage() + "<br>" +
                    "Tipo: " + e.getClass().getName();
        }
    }
}
