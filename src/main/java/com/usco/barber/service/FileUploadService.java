package com.usco.barber.service;

import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;

public interface FileUploadService {
    String guardarImagen(MultipartFile archivo) throws IOException;
    String guardarImagenBarbero(MultipartFile archivo) throws IOException;
    void eliminarImagen(String nombreArchivo) throws IOException;
    void eliminarImagenBarbero(String nombreArchivo) throws IOException;

    // NUEVOS MÉTODOS SEGUROS (no lanzan excepciones)
    boolean eliminarImagenSeguro(String nombreArchivo);
    boolean eliminarImagenBarberoSeguro(String nombreArchivo);

    boolean esImagenValida(MultipartFile archivo);
}
