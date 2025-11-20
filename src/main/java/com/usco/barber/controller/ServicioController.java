package com.usco.barber.controller;

import com.usco.barber.model.Servicio;
import com.usco.barber.service.ServicioService;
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
import org.springframework.web.bind.annotation.*;

@Controller
@RequestMapping("/servicios")
@Tag(name = "Catálogo de Servicios", description = "Operaciones para consultar el catálogo público de servicios de barbería")
public class ServicioController {

    @Autowired
    private ServicioService servicioService;

    @Operation(
            summary = "Listar todos los servicios activos",
            description = "Muestra el catálogo completo de servicios activos disponibles en la barbería, organizados por categorías"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de servicios obtenida exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping
    public String listarServicios(Model model) {
        model.addAttribute("servicios", servicioService.obtenerServiciosActivos());
        return "servicios/lista";
    }

    @Operation(
            summary = "Listar servicios por categoría",
            description = "Muestra todos los servicios activos filtrados por una categoría específica (ej: corte, barba, tratamientos)"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Servicios de la categoría obtenidos exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "404", description = "Categoría no encontrada"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/categoria/{categoria}")
    public String listarServiciosPorCategoria(
            @Parameter(description = "Nombre de la categoría de servicios", required = true,
                    example = "CORTE", schema = @Schema(allowableValues = {"CORTE", "BARBA", "TRATAMIENTO", "COMBO"}))
            @PathVariable String categoria,
            Model model) {
        model.addAttribute("servicios", servicioService.obtenerServiciosPorCategoria(categoria));
        model.addAttribute("categoriaActual", categoria);
        return "servicios/lista";
    }

    @Operation(
            summary = "Ver detalle de servicio",
            description = "Muestra información detallada de un servicio específico incluyendo precio, duración, descripción y disponibilidad"
    )
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Detalle del servicio mostrado exitosamente",
                    content = @Content(mediaType = "text/html")),
            @ApiResponse(responseCode = "404", description = "Servicio no encontrado"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/{id}")
    public String verDetalleServicio(
            @Parameter(description = "ID único del servicio", required = true, example = "1")
            @PathVariable Long id,
            Model model) {
        Servicio servicio = servicioService.obtenerServicioPorId(id)
                .orElseThrow(() -> new IllegalArgumentException("Servicio no encontrado"));
        model.addAttribute("servicio", servicio);
        return "servicios/detalle";
    }
}
