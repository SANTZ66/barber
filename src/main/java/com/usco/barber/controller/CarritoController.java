package com.usco.barber.controller;

import com.usco.barber.model.Carrito;
import com.usco.barber.model.Usuario;
import com.usco.barber.service.CarritoService;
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
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@Controller
@RequestMapping("/carrito")
@Tag(name = "Carrito de Compras", description = "Operaciones para gestionar el carrito de servicios del cliente")
@SecurityRequirement(name = "bearerAuth")
public class CarritoController {

    @Autowired
    private CarritoService carritoService;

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

        if (authentication.getPrincipal() instanceof Usuario) {
            return (Usuario) authentication.getPrincipal();
        } else {
            String username = authentication.getName();
            return usuarioService.obtenerUsuarioPorCorreo(username);
        }
    }

    @Operation(
            summary = "Ver carrito",
            description = "Muestra el contenido del carrito del cliente autenticado con todos los servicios agregados"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Carrito obtenido exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requiere rol de cliente")
    })
    @GetMapping
    public String verCarrito(Model model, Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Carrito carrito = carritoService.obtenerCarritoCliente(cliente);
            model.addAttribute("carrito", carrito);
            return "carrito/ver";
        } catch (Exception e) {
            model.addAttribute("error", "Error al cargar el carrito: " + e.getMessage());
            return "error403";
        }
    }

    @Operation(
            summary = "Agregar servicio al carrito",
            description = "Agrega un servicio al carrito del cliente. Solo se permite un servicio de cada tipo por carrito"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio agregado exitosamente - Redirección según parámetro"),
            @ApiResponse(responseCode = "400", description = "El servicio ya existe en el carrito"),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @PostMapping("/agregar")
    public String agregarServicio(
            @Parameter(description = "ID del servicio a agregar", required = true, example = "1")
            @RequestParam("servicioId") Long servicioId,
            @Parameter(description = "Cantidad del servicio (siempre será 1)", example = "1")
            @RequestParam(value = "cantidad", defaultValue = "1") Integer cantidad,
            @Parameter(description = "Si true, redirige al carrito; si false, redirige a servicios")
            @RequestParam(value = "redirect", defaultValue = "false") boolean redirect,
            Authentication authentication,
            RedirectAttributes redirectAttributes,
            @RequestHeader(value = "X-Requested-With", required = false) String requestedWith) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);

            // Verificar si el servicio ya existe en el carrito
            Carrito carrito = carritoService.obtenerCarritoCliente(cliente);
            boolean servicioExistente = carrito.getItems().stream()
                    .anyMatch(item -> item.getServicio().getId().equals(servicioId));

            if (servicioExistente) {
                String mensajeError = "Ya tienes este servicio en el carrito. Solo puedes agregar un servicio de cada tipo.";

                // Si es una solicitud AJAX, devolver un error
                if ("XMLHttpRequest".equals(requestedWith)) {
                    return "redirect:/servicios?error=" + mensajeError;
                }

                redirectAttributes.addFlashAttribute("error", mensajeError);
                return "redirect:/servicios";
            }

            // Siempre agregar con cantidad 1
            carritoService.agregarServicio(cliente, servicioId, 1);
            redirectAttributes.addFlashAttribute("mensaje", "Servicio agregado al carrito");

            // Si es una solicitud AJAX, devolver un mensaje de éxito
            if ("XMLHttpRequest".equals(requestedWith)) {
                return "redirect:/servicios?mensaje=Servicio agregado al carrito";
            }

            // Determinar a dónde redirigir basado en el parámetro
            if (redirect) {
                return "redirect:/carrito";
            } else {
                // Redirigir de vuelta a la página de servicios
                return "redirect:/servicios";
            }
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al agregar al carrito: " + e.getMessage());

            // Si es una solicitud AJAX, devolver un error
            if ("XMLHttpRequest".equals(requestedWith)) {
                return "redirect:/servicios?error=" + e.getMessage();
            }

            return "redirect:/servicios";
        }
    }

    @Operation(
            summary = "Eliminar item del carrito",
            description = "Elimina un item específico del carrito del cliente"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Item eliminado exitosamente - Redirección al carrito"),
            @ApiResponse(responseCode = "404", description = "Item no encontrado en el carrito"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "403", description = "No tienes permiso para eliminar este item")
    })
    @PostMapping("/eliminar")
    public String eliminarItem(
            @Parameter(description = "ID del item a eliminar del carrito", required = true, example = "1")
            @RequestParam("itemId") Long itemId,
            Authentication authentication,
            RedirectAttributes redirectAttributes) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            carritoService.eliminarItem(cliente, itemId);
            redirectAttributes.addFlashAttribute("mensaje", "Item eliminado del carrito");
            return "redirect:/carrito";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al eliminar del carrito: " + e.getMessage());
            return "redirect:/carrito";
        }
    }

    @Operation(
            summary = "Vaciar carrito",
            description = "Elimina todos los items del carrito del cliente"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Carrito vaciado exitosamente - Redirección al carrito"),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/vaciar")
    public String vaciarCarrito(Authentication authentication,
                                RedirectAttributes redirectAttributes) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            carritoService.vaciarCarrito(cliente);
            redirectAttributes.addFlashAttribute("mensaje", "Carrito vaciado correctamente");
            return "redirect:/carrito";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al vaciar el carrito: " + e.getMessage());
            return "redirect:/carrito";
        }
    }

    @Operation(
            summary = "Obtener cantidad de items (API)",
            description = "Devuelve el número de items únicos en el carrito del cliente autenticado"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Cantidad obtenida exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(type = "integer", example = "3")
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Error al obtener la cantidad",
                    content = @Content(mediaType = "application/json")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/api/cantidad")
    @ResponseBody
    public ResponseEntity<?> obtenerCantidadItems(Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Carrito carrito = carritoService.obtenerCarritoCliente(cliente);
            int cantidadItems = carrito.getItems().size(); // Contar número de items, no la cantidad de cada uno
            return ResponseEntity.ok(cantidadItems);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @Operation(
            summary = "Obtener items del carrito (API)",
            description = "Devuelve la lista detallada de todos los items en el carrito del cliente"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Items obtenidos exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(
                                    type = "array",
                                    description = "Lista de items del carrito"
                            )
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Error al obtener los items",
                    content = @Content(mediaType = "application/json")),
            @ApiResponse(responseCode = "401", description = "Usuario no autenticado")
    })
    @GetMapping("/api/items")
    @ResponseBody
    public ResponseEntity<?> obtenerItemsCarrito(Authentication authentication) {
        try {
            Usuario cliente = obtenerUsuarioActual(authentication);
            Carrito carrito = carritoService.obtenerCarritoCliente(cliente);

            // Convertir a formato JSON amigable
            List<Map<String, Object>> itemsDTO = carrito.getItems().stream().map(item -> {
                Map<String, Object> dto = new HashMap<>();
                dto.put("id", item.getId());
                dto.put("servicioId", item.getServicio().getId());
                dto.put("nombre", item.getServicio().getNombre());
                dto.put("precio", item.getPrecioUnitario());
                dto.put("cantidad", item.getCantidad());
                dto.put("subtotal", item.getSubtotal());
                return dto;
            }).collect(Collectors.toList());

            return ResponseEntity.ok(itemsDTO);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
