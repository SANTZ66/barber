package com.usco.barber.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class FileUploadServiceImpl implements FileUploadService {

    @Value("${app.upload.dir:src/main/resources/static/uploads/servicios/}")
    private String uploadDir;

    @Value("${app.upload.barberos.dir:src/main/resources/static/uploads/barberos/}")
    private String uploadBarberosDir;

    private final List<String> extensionesPermitidas = Arrays.asList("jpg", "jpeg", "png", "gif", "webp");
    private final long tamaximoMaximo = 5 * 1024 * 1024; // 5MB

    @Override
    public String guardarImagen(MultipartFile archivo) throws IOException {
        if (archivo == null || archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo no puede estar vacío");
        }

        if (!esImagenValida(archivo)) {
            throw new IllegalArgumentException("Tipo de archivo no válido");
        }

        // Crear directorio si no existe
        Path directorioPath = Paths.get(uploadDir);
        if (!Files.exists(directorioPath)) {
            Files.createDirectories(directorioPath);
        }

        // Generar nombre único para el archivo
        String extension = obtenerExtension(archivo.getOriginalFilename());
        String nombreArchivo = "servicio_" + UUID.randomUUID().toString() + "." + extension;

        // Guardar archivo
        Path rutaArchivo = directorioPath.resolve(nombreArchivo);
        Files.copy(archivo.getInputStream(), rutaArchivo, StandardCopyOption.REPLACE_EXISTING);

        return nombreArchivo;
    }

    @Override
    public String guardarImagenBarbero(MultipartFile archivo) throws IOException {
        if (archivo == null || archivo.isEmpty()) {
            throw new IllegalArgumentException("El archivo no puede estar vacío");
        }

        if (!esImagenValida(archivo)) {
            throw new IllegalArgumentException("Tipo de archivo no válido");
        }

        // Crear directorio de barberos si no existe
        Path directorioPath = Paths.get(uploadBarberosDir);
        if (!Files.exists(directorioPath)) {
            Files.createDirectories(directorioPath);
        }

        // Generar nombre único para el archivo
        String extension = obtenerExtension(archivo.getOriginalFilename());
        String nombreArchivo = "barbero_" + UUID.randomUUID().toString() + "." + extension;

        // Guardar archivo
        Path rutaArchivo = directorioPath.resolve(nombreArchivo);
        Files.copy(archivo.getInputStream(), rutaArchivo, StandardCopyOption.REPLACE_EXISTING);

        return nombreArchivo;
    }

    @Override
    public void eliminarImagen(String nombreArchivo) throws IOException {
        if (nombreArchivo != null && !nombreArchivo.isEmpty()) {
            Path rutaArchivo = Paths.get(uploadDir).resolve(nombreArchivo);
            if (Files.exists(rutaArchivo)) {
                Files.delete(rutaArchivo);
            }
        }
    }

    @Override
    public void eliminarImagenBarbero(String nombreArchivo) throws IOException {
        if (nombreArchivo != null && !nombreArchivo.isEmpty()) {
            Path rutaArchivo = Paths.get(uploadBarberosDir).resolve(nombreArchivo);
            if (Files.exists(rutaArchivo)) {
                Files.delete(rutaArchivo);
            }
        }
    }

    // NUEVOS MÉTODOS SEGUROS (no lanzan excepciones)
    @Override
    public boolean eliminarImagenSeguro(String nombreArchivo) {
        try {
            eliminarImagen(nombreArchivo);
            return true;
        } catch (IOException e) {
            System.err.println("Error al eliminar imagen: " + nombreArchivo + " - " + e.getMessage());
            return false;
        }
    }

    @Override
    public boolean eliminarImagenBarberoSeguro(String nombreArchivo) {
        try {
            eliminarImagenBarbero(nombreArchivo);
            return true;
        } catch (IOException e) {
            System.err.println("Error al eliminar imagen de barbero: " + nombreArchivo + " - " + e.getMessage());
            return false;
        }
    }

    @Override
    public boolean esImagenValida(MultipartFile archivo) {
        if (archivo == null || archivo.isEmpty()) {
            return false;
        }

        // Verificar tamaño
        if (archivo.getSize() > tamaximoMaximo) {
            return false;
        }

        // Verificar tipo MIME
        String contentType = archivo.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return false;
        }

        // Verificar extensión
        String extension = obtenerExtension(archivo.getOriginalFilename());
        return extensionesPermitidas.contains(extension.toLowerCase());
    }

    private String obtenerExtension(String nombreArchivo) {
        if (nombreArchivo == null || nombreArchivo.lastIndexOf(".") == -1) {
            return "";
        }
        return nombreArchivo.substring(nombreArchivo.lastIndexOf(".") + 1).toLowerCase();
    }
}
