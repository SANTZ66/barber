package com.usco.barber.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;
import java.time.LocalTime;

@Data
public class CitaDTO {

    @NotNull(message = "Debe seleccionar una fecha")
    @FutureOrPresent(message = "La fecha no puede estar en el pasado")
    @DateTimeFormat(pattern = "yyyy-MM-dd")
    private LocalDate fecha;

    @NotNull(message = "Debe seleccionar una hora")
    @DateTimeFormat(pattern = "HH:mm")
    private LocalTime hora;

    @NotNull(message = "Debe seleccionar un barbero")
    private Long barberoId;
}
