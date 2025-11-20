package com.usco.barber.controller;

import com.usco.barber.model.Usuario;
import com.usco.barber.repository.UsuarioRepository;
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

@Controller
@RequestMapping("/admin")
@Tag(name = "👥 Admin - Clientes", description = "Gestión administrativa de clientes del sistema")
@SecurityRequirement(name = "session")
public class AdminClienteController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Operation(
            summary = "📋 Listar todos los clientes",
            description = "Muestra una lista completa de todos los clientes registrados en el sistema " +
                    "con información de contacto, estado y estadísticas de citas.",
            tags = {"Consultas"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "✅ Lista de clientes obtenida exitosamente",
                    content = @Content(
                            mediaType = "text/html",
                            schema = @Schema(type = "string", description = "Vista HTML con lista de clientes")
                    )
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
    @GetMapping("/clientes")
    public String listarClientes(Model model) {
        List<Usuario> usuarios = usuarioRepository.findAll();
        model.addAttribute("usuarios", usuarios);
        return "admin/clientes";
    }

    @Operation(
            summary = "🔄 Cambiar estado de cliente",
            description = "Alterna el estado activo/inactivo de un cliente. Los clientes inactivos " +
                    "no pueden realizar nuevas citas pero mantienen su historial y datos.",
            tags = {"Estado"}
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "302",
                    description = "✅ Estado del cliente cambiado exitosamente"
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "⚠️ El usuario seleccionado no es un cliente válido",
                    content = @Content(mediaType = "text/html")
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "❌ Cliente no encontrado en el sistema",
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
    @PostMapping("/clientes/toggle-estado")
    public String toggleEstadoCliente(
            @Parameter(
                    description = "ID único del cliente cuyo estado se va a cambiar",
                    required = true,
                    example = "1",
                    schema = @Schema(
                            type = "integer",
                            format = "int64",
                            minimum = "1",
                            description = "Identificador numérico del cliente"
                    )
            )
            @RequestParam("clienteId") Long clienteId,

            @Parameter(hidden = true) RedirectAttributes redirectAttributes) {

        try {
            Usuario cliente = usuarioRepository.findById(clienteId)
                    .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));

            // Verificar que sea un cliente
            if (!cliente.isRoleCliente()) {
                redirectAttributes.addFlashAttribute("mensajeError",
                        "El usuario seleccionado no es un cliente");
                return "redirect:/admin/clientes";
            }

            // Cambiar el estado
            cliente.setActivo(!cliente.isActivo());
            usuarioRepository.save(cliente);

            String mensaje = cliente.isActivo() ?
                    "Cliente activado correctamente" :
                    "Cliente desactivado correctamente";

            redirectAttributes.addFlashAttribute("mensajeExito", mensaje);

        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("mensajeError",
                    "Error al cambiar estado del cliente: " + e.getMessage());
        }

        return "redirect:/admin/clientes";
    }
}
