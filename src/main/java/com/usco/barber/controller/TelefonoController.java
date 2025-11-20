package com.usco.barber.controller;

import com.usco.barber.model.Telefono;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.TelefonoService;
import com.usco.barber.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/telefonos")
@Tag(name = "Gestión de Teléfonos", description = "Operaciones para gestionar los números de teléfono del usuario autenticado")
@SecurityRequirement(name = "bearerAuth")
public class TelefonoController {

    @Autowired
    private TelefonoService telefonoService;

    @Autowired
    private UsuarioService usuarioService;

    @Operation(
            summary = "Listar teléfonos del usuario",
            description = "Muestra todos los números de teléfono asociados al usuario autenticado, indicando cuál es el principal"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de teléfonos obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping
    public String misTelefonos(Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(auth.getName());

        List<Telefono> telefonos = telefonoService.obtenerTelefonosUsuario(usuario.getId());
        model.addAttribute("telefonos", telefonos);
        model.addAttribute("usuario", usuario);

        return "telefonos/lista";
    }

    @Operation(
            summary = "Mostrar formulario para nuevo teléfono",
            description = "Muestra el formulario para agregar un nuevo número de teléfono al perfil del usuario"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/nuevo")
    public String formularioNuevoTelefono(Model model) {
        model.addAttribute("telefono", new Telefono());
        return "telefonos/formulario";
    }

    @Operation(
            summary = "Guardar nuevo teléfono",
            description = "Guarda un nuevo número de teléfono para el usuario autenticado con validaciones de formato y unicidad"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Teléfono guardado exitosamente - Redirección a lista"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "409", description = "El número ya existe para este usuario")
    })
    @PostMapping
    public String guardarTelefono(
            @Parameter(description = "Número de teléfono", required = true, example = "+57 300 123 4567")
            @RequestParam String numero,
            @Parameter(description = "Tipo de teléfono", required = true,
                    schema = @Schema(allowableValues = {"MOVIL", "FIJO", "TRABAJO", "CASA"}))
            @RequestParam String tipo,
            @Parameter(description = "Indica si es el teléfono principal", example = "false")
            @RequestParam(defaultValue = "false") boolean principal) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(auth.getName());

        telefonoService.agregarTelefono(usuario.getId(), numero, tipo, principal);

        return "redirect:/telefonos";
    }

    @Operation(
            summary = "Mostrar formulario de edición de teléfono",
            description = "Muestra el formulario para editar un teléfono existente del usuario autenticado"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de edición mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para editar este teléfono"),
            @ApiResponse(responseCode = "404", description = "Teléfono no encontrado"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/{id}/editar")
    public String formularioEditarTelefono(
            @Parameter(description = "ID del teléfono a editar", required = true, example = "1")
            @PathVariable Long id,
            Model model) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(auth.getName());

        Telefono telefono = telefonoService.obtenerTelefonoPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Teléfono no encontrado"));

        // Verificar que el teléfono pertenece al usuario autenticado
        if (!telefono.getUsuario().getId().equals(usuario.getId())) {
            return "redirect:/telefonos";
        }

        model.addAttribute("telefono", telefono);
        return "telefonos/formulario";
    }

    @Operation(
            summary = "Actualizar teléfono existente",
            description = "Actualiza la información de un teléfono existente del usuario autenticado"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Teléfono actualizado exitosamente - Redirección a lista"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para actualizar este teléfono"),
            @ApiResponse(responseCode = "404", description = "Teléfono no encontrado"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @PostMapping("/{id}")
    public String actualizarTelefono(
            @Parameter(description = "ID del teléfono a actualizar", required = true, example = "1")
            @PathVariable Long id,
            @Parameter(description = "Nuevo número de teléfono", required = true, example = "+57 300 123 4567")
            @RequestParam String numero,
            @Parameter(description = "Nuevo tipo de teléfono", required = true,
                    schema = @Schema(allowableValues = {"MOVIL", "FIJO", "TRABAJO", "CASA"}))
            @RequestParam String tipo,
            @Parameter(description = "Indica si debe ser el teléfono principal", example = "false")
            @RequestParam(defaultValue = "false") boolean principal) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(auth.getName());

        Telefono telefono = telefonoService.obtenerTelefonoPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Teléfono no encontrado"));

        // Verificar que el teléfono pertenece al usuario autenticado
        if (!telefono.getUsuario().getId().equals(usuario.getId())) {
            return "redirect:/telefonos";
        }

        telefonoService.actualizarTelefono(id, numero, tipo, principal);

        return "redirect:/telefonos";
    }

    @Operation(
            summary = "Eliminar teléfono",
            description = "Elimina un número de teléfono del perfil del usuario autenticado. No se puede eliminar si es el único teléfono"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Teléfono eliminado exitosamente"),
            @ApiResponse(responseCode = "400", description = "No se puede eliminar - Es el único teléfono o teléfono principal"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para eliminar este teléfono"),
            @ApiResponse(responseCode = "404", description = "Teléfono no encontrado"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarTelefono(
            @Parameter(description = "ID del teléfono a eliminar", required = true, example = "1")
            @PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Usuario usuario = usuarioService.obtenerUsuarioPorCorreo(auth.getName());

        Telefono telefono = telefonoService.obtenerTelefonoPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Teléfono no encontrado"));

        // Verificar que el teléfono pertenece al usuario autenticado
        if (!telefono.getUsuario().getId().equals(usuario.getId())) {
            return ResponseEntity.badRequest().body("No tienes permiso para eliminar este teléfono");
        }

        telefonoService.eliminarTelefono(id);

        return ResponseEntity.ok().build();
    }

    @Operation(
            summary = "Obtener teléfono por ID",
            description = "Obtiene la información detallada de un teléfono específico en formato JSON"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Teléfono encontrado",
                    content = @Content(mediaType = "application/json",
                            schema = @Schema(implementation = Telefono.class))),
            @ApiResponse(responseCode = "404", description = "Teléfono no encontrado"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/{id}")
    @ResponseBody
    public ResponseEntity<Telefono> obtenerTelefono(
            @Parameter(description = "ID del teléfono a consultar", required = true, example = "1")
            @PathVariable Long id) {
        return telefonoService.obtenerTelefonoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
