package com.usco.barber.controller;

import com.usco.barber.dto.BarberoRegistroDTO;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.UsuarioService;
import com.usco.barber.service.FileUploadService;
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.media.*;
import io.swagger.v3.oas.annotations.parameters.*;
import io.swagger.v3.oas.annotations.responses.*;
import io.swagger.v3.oas.annotations.tags.*;
import io.swagger.v3.oas.annotations.security.*;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

@Controller
@RequestMapping("/admin")
@Tag(name = "🧔 Admin - Barberos", description = "Gestión administrativa de barberos del sistema")
@SecurityRequirement(name = "session")
public class AdminBarberoController {

    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private FileUploadService fileUploadService;

    @Operation(
            summary = "📋 Mostrar formulario de registro",
            description = "Renderiza la vista del formulario para registrar un nuevo barbero en el sistema. " +
                    "Incluye campos para datos personales e imagen de perfil.",
            tags = {"Formularios"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Formulario mostrado exitosamente",
                    content = @Content(mediaType = "text/html", schema = @Schema(type = "string"))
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
    @GetMapping("/registrar-barbero")
    public String mostrarFormularioRegistroBarbero(Model model) {
        model.addAttribute("barberoDTO", new BarberoRegistroDTO());
        return "admin/registrar-barbero";
    }

    @Operation(
            summary = "💾 Registrar nuevo barbero",
            description = "Procesa el formulario de registro de barbero con validaciones completas. " +
                    "Incluye verificación de correo único, procesamiento de imagen de perfil y " +
                    "asignación automática del rol de barbero.",
            tags = {"Registro"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Barbero registrado exitosamente - Redirección a lista"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ Error de validación en datos del formulario",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "⚠️ Conflicto - El correo ya está registrado",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "422",
                    description = "⚠️ Error al procesar imagen de perfil",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor",
                    content = @Content(mediaType = "text/html")
            )
    })
    @PostMapping("/registrar-barbero")
    public String registrarBarbero(
            @Parameter(
                    description = "Datos completos del barbero a registrar",
                    required = true,
                    schema = @Schema(implementation = BarberoRegistroDTO.class)
            )
            @Valid @ModelAttribute("barberoDTO") BarberoRegistroDTO barberoDTO,

            @Parameter(hidden = true) BindingResult result,
            @Parameter(hidden = true) Model model,
            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {

        if (result.hasErrors()) {
            return "admin/registrar-barbero";
        }

        try {
            // Verificar si el correo ya está registrado
            if (usuarioService.existeCorreo(barberoDTO.getCorreo())) {
                model.addAttribute("errorCorreo", "Este correo ya está registrado");
                return "admin/registrar-barbero";
            }

            // Procesar imagen si se subió
            String nombreImagen = null;
            if (barberoDTO.getImagenPerfil() != null && !barberoDTO.getImagenPerfil().isEmpty()) {
                try {
                    nombreImagen = fileUploadService.guardarImagenBarbero(barberoDTO.getImagenPerfil());
                } catch (Exception e) {
                    model.addAttribute("error", "Error al procesar la imagen: " + e.getMessage());
                    return "admin/registrar-barbero";
                }
            }

            // Registrar el barbero con imagen
            Usuario barbero = usuarioService.registrarBarberoConImagen(
                    barberoDTO.getNombre(),
                    barberoDTO.getCorreo(),
                    barberoDTO.getPassword(),
                    barberoDTO.getTelefono(),
                    nombreImagen
            );

            redirectAttributes.addFlashAttribute("mensaje",
                    "Barbero " + barbero.getNombre() + " registrado exitosamente");
            return "redirect:/admin/barberos";

        } catch (Exception e) {
            model.addAttribute("error", "Error al registrar el barbero: " + e.getMessage());
            return "admin/registrar-barbero";
        }
    }

    @Operation(
            summary = "📋 Listar barberos",
            description = "Muestra una lista completa de todos los barberos registrados en el sistema " +
                    "con información básica y estado actual (activo/inactivo).",
            tags = {"Consultas"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Lista de barberos obtenida exitosamente",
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
    @GetMapping("/barberos")
    public String listarBarberos(Model model) {
        model.addAttribute("barberos", usuarioService.obtenerTodosBarberos());
        return "admin/lista-barberos";
    }

    @Operation(
            summary = "🔴 Desactivar barbero",
            description = "Cambia el estado de un barbero a inactivo. Los barberos inactivos no pueden " +
                    "recibir nuevas citas pero mantienen su historial.",
            tags = {"Estado"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Barbero registrado exitosamente - Redirección a lista"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Barbero no encontrado"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ El barbero ya está inactivo"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/desactivar-barbero/{id}")
    public String desactivarBarbero(
            @Parameter(
                    description = "ID único del barbero a desactivar",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {
        try {
            Usuario barbero = usuarioService.cambiarEstadoBarbero(id, false);
            redirectAttributes.addFlashAttribute("mensaje",
                    "Barbero " + barbero.getNombre() + " desactivado correctamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al desactivar el barbero: " + e.getMessage());
        }
        return "redirect:/admin/barberos";
    }

    @Operation(
            summary = "🟢 Activar barbero",
            description = "Cambia el estado de un barbero a activo. Los barberos activos pueden " +
                    "recibir nuevas citas y aparecer en la selección de disponibilidad.",
            tags = {"Estado"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Barbero registrado exitosamente - Redirección a lista"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Barbero no encontrado"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ El barbero ya está activo"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "❌ Error interno del servidor"
            )
    })
    @PostMapping("/activar-barbero/{id}")
    public String activarBarbero(
            @Parameter(
                    description = "ID único del barbero a activar",
                    required = true,
                    example = "1",
                    schema = @Schema(type = "integer", format = "int64", minimum = "1")
            )
            @PathVariable Long id,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {
        try {
            Usuario barbero = usuarioService.cambiarEstadoBarbero(id, true);
            redirectAttributes.addFlashAttribute("mensaje",
                    "Barbero " + barbero.getNombre() + " activado correctamente");
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al activar el barbero: " + e.getMessage());
        }
        return "redirect:/admin/barberos";
    }
}
