package com.usco.barber.controller;

import com.usco.barber.model.Usuario;
import com.usco.barber.service.CarritoService;
import com.usco.barber.service.CitaService;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/disponibilidad")
@Tag(name = "Disponibilidad", description = "API para consultar disponibilidad de barberos y horarios")
public class DisponibilidadController {

    @Autowired
    private CitaService citaService;

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private CarritoService carritoService;

    private Usuario obtenerUsuarioActual() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() ||
                "anonymousUser".equals(authentication.getPrincipal())) {
            return null;
        }

        if (authentication.getPrincipal() instanceof Usuario) {
            return (Usuario) authentication.getPrincipal();
        } else {
            String username = authentication.getName();
            return usuarioService.obtenerUsuarioPorCorreo(username);
        }
    }

    @Operation(
            summary = "Obtener horas disponibles",
            description = "Devuelve las horas disponibles para agendar cita considerando la duración de los servicios en el carrito del cliente"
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
    @GetMapping("/horas")
    public ResponseEntity<?> obtenerHorasDisponibles(
            @Parameter(description = "Fecha para consultar disponibilidad", required = true, example = "2024-01-15")
            @RequestParam("fecha") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "ID del barbero (0 para cualquier barbero disponible)", required = true, example = "1")
            @RequestParam("barberoId") Long barberoId) {
        try {
            // Obtener el usuario actual para considerar la duración de su carrito
            Usuario clienteActual = obtenerUsuarioActual();
            Long clienteId = clienteActual != null ? clienteActual.getId() : null;

            List<LocalTime> horasDisponibles;

            // Si barberoId es 0, obtener horas para cualquier barbero
            if (barberoId == 0) {
                // Obtener todos los barberos activos
                List<Usuario> barberos = usuarioService.obtenerBarberosActivos();

                // Crear una lista combinada de todas las horas disponibles
                horasDisponibles = barberos.stream()
                        .flatMap(barbero -> citaService.obtenerHorasDisponiblesParaCarrito(
                                fecha, barbero.getId(), clienteId).stream())
                        .distinct()
                        .sorted()
                        .collect(Collectors.toList());
            } else {
                // Obtener horas para el barbero específico
                horasDisponibles = citaService.obtenerHorasDisponiblesParaCarrito(
                        fecha, barberoId, clienteId);
            }

            // Convertir LocalTime a String para la respuesta JSON
            List<String> horasFormateadas = horasDisponibles.stream()
                    .map(hora -> hora.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm")))
                    .collect(Collectors.toList());

            return ResponseEntity.ok(horasFormateadas);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @Operation(
            summary = "Verificar disponibilidad de día",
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
    @GetMapping("/dia-disponible")
    public ResponseEntity<?> verificarDiaDisponible(
            @Parameter(description = "Fecha para verificar disponibilidad", required = true, example = "2024-01-15")
            @RequestParam("fecha") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "ID del barbero (0 para cualquier barbero)", required = true, example = "1")
            @RequestParam("barberoId") Long barberoId) {
        try {
            boolean disponible;

            // Si barberoId es 0, verificar disponibilidad para cualquier barbero
            if (barberoId == 0) {
                disponible = citaService.esDiaDisponibleParaCualquierBarbero(fecha);
            } else {
                disponible = citaService.esDiaDisponible(fecha, barberoId);
            }

            return ResponseEntity.ok(disponible);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @Operation(
            summary = "Obtener barberos disponibles",
            description = "Devuelve la lista de barberos disponibles para una fecha y hora específica"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Lista de barberos disponibles obtenida exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(
                                    type = "array",
                                    description = "Lista de barberos con información básica"
                            )
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Error en los parámetros de la solicitud",
                    content = @Content(mediaType = "application/json")),
            @ApiResponse(responseCode = "422", description = "Formato de hora inválido")
    })
    @GetMapping("/barberos-disponibles")
    public ResponseEntity<?> obtenerBarberosDisponibles(
            @Parameter(description = "Fecha para consultar disponibilidad", required = true, example = "2024-01-15")
            @RequestParam("fecha") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fecha,
            @Parameter(description = "Hora en formato HH:mm", required = true, example = "09:00")
            @RequestParam("hora") String horaStr) {
        try {
            LocalTime hora = LocalTime.parse(horaStr, java.time.format.DateTimeFormatter.ofPattern("HH:mm"));
            List<Usuario> barberos = citaService.obtenerBarberosDisponibles(fecha, hora);

            // Convertir a formato simple para JSON
            List<Object> barberosSimplificados = barberos.stream()
                    .map(barbero -> {
                        return new Object() {
                            public final Long id = barbero.getId();
                            public final String nombre = barbero.getNombre();
                            public final String rol = barbero.getRolNombre();
                        };
                    })
                    .collect(Collectors.toList());

            return ResponseEntity.ok(barberosSimplificados);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}
