package com.usco.barber.controller;

import com.usco.barber.dto.CitaDTO;
import com.usco.barber.model.Cita;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.CitaService;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Controller
@RequestMapping("/cliente")
@Tag(name = "Gestión de Citas", description = "Operaciones para que los clientes gestionen sus citas")
@SecurityRequirement(name = "bearerAuth")
public class CitaController {

    @Autowired
    private CitaService citaService;

    @Autowired
    private UsuarioService usuarioService;

    // Obtener el cliente actual
    private Usuario obtenerClienteActual(Authentication authentication) {
        if (authentication.getPrincipal() instanceof Usuario) {
            return (Usuario) authentication.getPrincipal();
        } else {
            String username = authentication.getName();
            return usuarioService.obtenerUsuarioPorCorreo(username);
        }
    }

    @Operation(
            summary = "Mostrar formulario de agendar cita",
            description = "Muestra el formulario para que el cliente agende una nueva cita con un barbero"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de cita mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/agendar-cita")
    public String mostrarFormularioAgendarCita(Model model) {
        try {
            model.addAttribute("citaDTO", new CitaDTO());
            model.addAttribute("barberos", usuarioService.obtenerBarberosActivos());
            return "cliente/agendar-cita";
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al cargar el formulario: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Agendar nueva cita",
            description = "Procesa el formulario para agendar una nueva cita con validación de disponibilidad"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Cita agendada exitosamente - Redirección a mis citas"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos del formulario"),
            @ApiResponse(responseCode = "409", description = "Conflicto - Horario no disponible o barbero inactivo"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/agendar-cita")
    public String agendarCita(
            @Parameter(description = "Datos de la cita a agendar", required = true)
            @Valid @ModelAttribute("citaDTO") CitaDTO citaDTO,
            BindingResult result,
            Authentication authentication,
            Model model,
            RedirectAttributes redirectAttributes) {

        if (result.hasErrors()) {
            model.addAttribute("barberos", usuarioService.obtenerBarberosActivos());
            return "cliente/agendar-cita";
        }

        try {
            Usuario cliente = obtenerClienteActual(authentication);

            // Verificar que el barbero esté activo
            Usuario barbero = usuarioService.obtenerUsuarioPorId(citaDTO.getBarberoId());
            if (!barbero.isActivo()) {
                throw new IllegalArgumentException("El barbero seleccionado no está disponible");
            }

            citaService.agendarCita(citaDTO.getFecha(), citaDTO.getHora(), cliente, citaDTO.getBarberoId());
            redirectAttributes.addFlashAttribute("mensaje", "La cita ha sido agendada correctamente");
            return "redirect:/cliente/mis-citas";
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al agendar la cita: " + e.getMessage());
            model.addAttribute("barberos", usuarioService.obtenerBarberosActivos());
            return "cliente/agendar-cita";
        }
    }

    @Operation(
            summary = "Ver mis citas",
            description = "Muestra todas las citas del cliente autenticado, tanto pasadas como futuras"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de citas obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/mis-citas")
    public String mostrarMisCitas(Model model, Authentication authentication) {
        try {
            Usuario cliente = obtenerClienteActual(authentication);
            List<Cita> citas = citaService.obtenerCitasCliente(cliente);
            model.addAttribute("citas", citas);
            return "cliente/mis-citas";
        } catch (Exception e) {
            e.printStackTrace();
            model.addAttribute("error", "Error al cargar las citas: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Cancelar cita",
            description = "Cancela una cita específica del cliente. Solo se pueden cancelar citas futuras"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Cita cancelada exitosamente - Redirección a mis citas"),
            @ApiResponse(responseCode = "400", description = "La cita no puede ser cancelada (ya pasó o está en proceso)"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para cancelar esta cita"),
            @ApiResponse(responseCode = "404", description = "Cita no encontrada"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @PostMapping("/cancelar-cita/{id}")
    public String cancelarCita(
            @Parameter(description = "ID de la cita a cancelar", required = true, example = "1")
            @PathVariable Long id,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            Usuario cliente = obtenerClienteActual(authentication);
            Cita cita = citaService.obtenerCitaPorId(id)
                    .orElseThrow(() -> new IllegalArgumentException("Cita no encontrada"));

            if (!cita.getCliente().getId().equals(cliente.getId())) {
                redirectAttributes.addFlashAttribute("error", "No tienes permiso para cancelar esta cita");
                return "redirect:/cliente/mis-citas";
            }

            citaService.cancelarCita(id);
            redirectAttributes.addFlashAttribute("mensaje", "La cita ha sido cancelada correctamente");
            return "redirect:/cliente/mis-citas";
        } catch (Exception e) {
            e.printStackTrace();
            redirectAttributes.addFlashAttribute("error", "Error al cancelar la cita: " + e.getMessage());
            return "redirect:/cliente/mis-citas";
        }
    }

    @Operation(
            summary = "Obtener horas disponibles (API)",
            description = "Devuelve las horas disponibles para agendar cita en una fecha específica con un barbero"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Horas disponibles obtenidas exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(
                                    type = "array",
                                    description = "Lista de horas disponibles en formato HH:mm",
                                    example = "[\"09:00\", \"10:00\", \"11:00\", \"14:00\", \"15:00\"]"
                            )
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Error en los parámetros de la solicitud",
                    content = @Content(mediaType = "application/json")),
            @ApiResponse(responseCode = "404", description = "Barbero no encontrado")
    })
    @GetMapping("/api/horas-disponibles")
    @ResponseBody
    public ResponseEntity<?> obtenerHorasDisponibles(
            @Parameter(description = "Fecha para consultar disponibilidad", required = true, example = "2024-01-15")
            @RequestParam("fecha") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "ID del barbero (0 para cualquier barbero)", required = true, example = "1")
            @RequestParam("barberoId") Long barberoId) {
        try {
            List<LocalTime> horasDisponibles;

            // Si barberoId es 0, obtener horas disponibles para cualquier barbero
            if (barberoId == 0) {
                List<Usuario> barberos = usuarioService.obtenerBarberosActivos();
                Set<LocalTime> todasLasHoras = new HashSet<>();

                for (Usuario barbero : barberos) {
                    List<LocalTime> horasBarberoDispo = citaService.obtenerHorasDisponibles(fecha, barbero.getId());
                    todasLasHoras.addAll(horasBarberoDispo);
                }

                horasDisponibles = new ArrayList<>(todasLasHoras);
                horasDisponibles.sort(LocalTime::compareTo);
            } else {
                horasDisponibles = citaService.obtenerHorasDisponibles(fecha, barberoId);
            }

            // Convertir LocalTime a String para la respuesta JSON
            List<String> horasFormateadas = horasDisponibles.stream()
                    .map(hora -> hora.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm")))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(horasFormateadas);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @Operation(
            summary = "Verificar disponibilidad de día (API)",
            description = "Verifica si un día específico tiene al menos una hora disponible para citas"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Estado de disponibilidad obtenido exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(
                                    type = "boolean",
                                    description = "true si el día tiene horas disponibles, false en caso contrario",
                                    example = "true"
                            )
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Error en los parámetros de la solicitud",
                    content = @Content(mediaType = "application/json")),
            @ApiResponse(responseCode = "404", description = "Barbero no encontrado")
    })
    @GetMapping("/api/dia-disponible")
    @ResponseBody
    public ResponseEntity<?> esDiaDisponible(
            @Parameter(description = "Fecha para verificar disponibilidad", required = true, example = "2024-01-15")
            @RequestParam("fecha") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "ID del barbero (0 para cualquier barbero)", required = true, example = "1")
            @RequestParam("barberoId") Long barberoId) {
        try {
            boolean disponible;

            // Si barberoId es 0, verificar disponibilidad para cualquier barbero
            if (barberoId == 0) {
                List<Usuario> barberos = usuarioService.obtenerBarberosActivos();
                disponible = false;

                for (Usuario barbero : barberos) {
                    if (citaService.esDiaDisponible(fecha, barbero.getId())) {
                        disponible = true;
                        break;
                    }
                }
            } else {
                disponible = citaService.esDiaDisponible(fecha, barberoId);
            }

            return ResponseEntity.ok(disponible);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}
