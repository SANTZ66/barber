package com.usco.barber.controller;

import com.usco.barber.model.Servicio;
import com.usco.barber.service.ServicioService;
import com.usco.barber.service.FileUploadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.validation.BindingResult;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.support.RedirectAttributes;

import jakarta.validation.Valid;

@Controller
@RequestMapping("/admin/servicios")
@Tag(name = "Administración de Servicios", description = "Operaciones para gestionar servicios de barbería")
public class AdminServicioController {

    @Autowired
    private ServicioService servicioService;

    @Autowired
    private FileUploadService fileUploadService;

    @Operation(
            summary = "Listar todos los servicios",
            description = "Muestra una lista de todos los servicios disponibles en la barbería"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de servicios obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requieren permisos de administrador")
    })
    @GetMapping
    public String listarServicios(Model model) {
        model.addAttribute("servicios", servicioService.obtenerTodosServicios());
        return "admin/servicios/lista";
    }

    @Operation(
            summary = "Mostrar formulario de nuevo servicio",
            description = "Muestra el formulario para crear un nuevo servicio de barbería"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de nuevo servicio mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requieren permisos de administrador")
    })
    @GetMapping("/nuevo")
    public String mostrarFormularioNuevo(Model model) {
        model.addAttribute("servicio", new Servicio());
        return "admin/servicios/formulario";
    }

    @Operation(
            summary = "Guardar servicio",
            description = "Procesa el formulario para crear o actualizar un servicio, incluyendo la gestión de imágenes"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio guardado exitosamente - Redirección a lista de servicios"),
            @ApiResponse(responseCode = "400", description = "Error de validación en los datos del formulario"),
            @ApiResponse(responseCode = "413", description = "Archivo de imagen demasiado grande (máximo 5MB)"),
            @ApiResponse(responseCode = "415", description = "Formato de imagen no válido (solo JPG, PNG, GIF, WEBP)"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/guardar")
    public String guardarServicio(
            @Parameter(description = "Datos del servicio a guardar", required = true)
            @Valid @ModelAttribute("servicio") Servicio servicio,
            BindingResult result,
            @Parameter(description = "Archivo de imagen del servicio")
            @RequestParam(value = "imagenArchivo", required = false) MultipartFile imagenArchivo,
            @Parameter(description = "Tipo de imagen: 'archivo' para subir archivo, 'url' para usar URL", example = "archivo")
            @RequestParam(value = "tipoImagen", required = false) String tipoImagen,
            RedirectAttributes redirectAttributes,
            Model model) {

        if (result.hasErrors()) {
            return "admin/servicios/formulario";
        }

        try {
            // Procesar imagen según el tipo seleccionado
            if ("archivo".equals(tipoImagen) && imagenArchivo != null && !imagenArchivo.isEmpty()) {
                // Validar archivo de imagen
                if (!fileUploadService.esImagenValida(imagenArchivo)) {
                    model.addAttribute("error", "Archivo de imagen no válido. Formatos permitidos: JPG, PNG, GIF, WEBP. Tamaño máximo: 5MB");
                    return "admin/servicios/formulario";
                }

                // Si es edición y ya tenía imagen, eliminar la anterior
                if (servicio.getId() != null) {
                    Servicio servicioExistente = servicioService.obtenerServicioPorId(servicio.getId())
                            .orElse(null);
                    if (servicioExistente != null && servicioExistente.getImagenUrl() != null
                            && servicioExistente.getImagenUrl().startsWith("/uploads/")) {
                        String nombreAnterior = servicioExistente.getImagenUrl().substring("/uploads/servicios/".length());
                        fileUploadService.eliminarImagen(nombreAnterior);
                    }
                }

                // Guardar nueva imagen
                String nombreArchivo = fileUploadService.guardarImagen(imagenArchivo);
                servicio.setImagenUrl("/uploads/servicios/" + nombreArchivo);
            }
            // Si es URL, ya viene en el campo imagenUrl del servicio

            // Validar que tenga al menos una imagen
            if (servicio.getImagenUrl() == null || servicio.getImagenUrl().trim().isEmpty()) {
                model.addAttribute("error", "Debe proporcionar una imagen para el servicio (archivo o URL)");
                return "admin/servicios/formulario";
            }

            servicioService.guardarServicio(servicio);

            String mensaje = servicio.getId() == null ?
                    "Servicio creado correctamente" : "Servicio actualizado correctamente";
            redirectAttributes.addFlashAttribute("mensaje", mensaje);

            return "redirect:/admin/servicios";

        } catch (Exception e) {
            model.addAttribute("error", "Error al guardar el servicio: " + e.getMessage());
            return "admin/servicios/formulario";
        }
    }

    @Operation(
            summary = "Mostrar formulario de edición",
            description = "Muestra el formulario para editar un servicio existente"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Formulario de edición mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "403", description = "Acceso denegado - Se requieren permisos de administrador")
    })
    @GetMapping("/editar/{id}")
    public String mostrarFormularioEditar(
            @Parameter(description = "ID del servicio a editar", required = true, example = "1")
            @PathVariable Long id,
            Model model) {
        Servicio servicio = servicioService.obtenerServicioPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Servicio no encontrado"));
        model.addAttribute("servicio", servicio);
        return "admin/servicios/formulario";
    }

    @Operation(
            summary = "Activar servicio",
            description = "Activa un servicio para que esté disponible para los clientes"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio activado exitosamente - Redirección a lista de servicios"),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/activar/{id}")
    public String activarServicio(
            @Parameter(description = "ID del servicio a activar", required = true, example = "1")
            @PathVariable Long id,
            RedirectAttributes redirectAttributes) {
        try {
            servicioService.activarServicio(id);
            redirectAttributes.addFlashAttribute("mensaje", "Servicio activado correctamente");
            return "redirect:/admin/servicios";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al activar el servicio: " + e.getMessage());
            return "redirect:/admin/servicios";
        }
    }

    @Operation(
            summary = "Desactivar servicio",
            description = "Desactiva un servicio para que no esté disponible para nuevas citas"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio desactivado exitosamente - Redirección a lista de servicios"),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/desactivar/{id}")
    public String desactivarServicio(
            @Parameter(description = "ID del servicio a desactivar", required = true, example = "1")
            @PathVariable Long id,
            RedirectAttributes redirectAttributes) {
        try {
            servicioService.desactivarServicio(id);
            redirectAttributes.addFlashAttribute("mensaje", "Servicio desactivado correctamente");
            return "redirect:/admin/servicios";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al desactivar el servicio: " + e.getMessage());
            return "redirect:/admin/servicios";
        }
    }

    @Operation(
            summary = "Eliminar servicio",
            description = "Elimina permanentemente un servicio del sistema, incluyendo su imagen asociada"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "302", description = "Servicio eliminado exitosamente - Redirección a lista de servicios"),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "409", description = "Conflicto - El servicio tiene citas asociadas y no puede ser eliminado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping("/eliminar/{id}")
    public String eliminarServicio(
            @Parameter(description = "ID del servicio a eliminar", required = true, example = "1")
            @PathVariable Long id,
            RedirectAttributes redirectAttributes) {
        try {
            // Obtener servicio para eliminar imagen asociada
            Servicio servicio = servicioService.obtenerServicioPorId(id).orElse(null);
            if (servicio != null && servicio.getImagenUrl() != null
                    && servicio.getImagenUrl().startsWith("/uploads/")) {
                String nombreArchivo = servicio.getImagenUrl().substring("/uploads/servicios/".length());
                fileUploadService.eliminarImagen(nombreArchivo);
            }

            servicioService.eliminarServicio(id);
            redirectAttributes.addFlashAttribute("mensaje", "Servicio eliminado correctamente");
            return "redirect:/admin/servicios";
        } catch (Exception e) {
            redirectAttributes.addFlashAttribute("error", "Error al eliminar el servicio: " + e.getMessage());
            return "redirect:/admin/servicios";
        }
    }
}
