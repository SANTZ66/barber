package com.usco.barber.model;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Usuario del sistema - puede ser cliente, barbero o administrador")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "Identificador único del usuario",
            example = "1",
            accessMode = Schema.AccessMode.READ_ONLY)
    private Long id;

    @Column(nullable = false)
    @Schema(description = "Nombre completo del usuario",
            example = "Juan Pérez",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String nombre;

    @Column(nullable = false, unique = true)
    @Schema(description = "Correo electrónico único del usuario",
            example = "juan.perez@email.com",
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String correo;

    @Column(nullable = false)
    @Schema(description = "Contraseña encriptada del usuario",
            accessMode = Schema.AccessMode.WRITE_ONLY,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private String password;

    @ManyToOne
    @JoinColumn(name = "rol_id", nullable = false)
    @Schema(description = "Rol asignado al usuario",
            implementation = Rol.class,
            requiredMode = Schema.RequiredMode.REQUIRED)
    private Rol rol;

    @Column(nullable = false)
    @Schema(description = "Indica si el usuario está activo en el sistema",
            example = "true",
            defaultValue = "true")
    private boolean activo = true;

    @Column(name = "imagen_perfil")
    @Schema(description = "Nombre del archivo de imagen de perfil",
            example = "barbero_001.jpg")
    private String imagenPerfil;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Schema(description = "Lista de teléfonos del usuario",
            accessMode = Schema.AccessMode.READ_ONLY)
    private List<Telefono> telefonos = new ArrayList<>();

    @Transient
    @Schema(description = "URL completa de la imagen de perfil",
            example = "/uploads/barberos/barbero_001.jpg",
            accessMode = Schema.AccessMode.READ_ONLY)
    public String getImagenPerfilUrl() {
        if (imagenPerfil != null && !imagenPerfil.isEmpty()) {
            return "/uploads/barberos/" + imagenPerfil;
        }
        return "/images/barbero-default.png";
    }

    @Transient
    @Schema(description = "Indica si el usuario tiene imagen de perfil personalizada",
            example = "true",
            accessMode = Schema.AccessMode.READ_ONLY)
    public boolean tieneImagenPerfil() {
        return imagenPerfil != null && !imagenPerfil.isEmpty();
    }

    @Transient
    @Schema(description = "Teléfono principal del usuario",
            example = "3001234567",
            accessMode = Schema.AccessMode.READ_ONLY)
    public String getTelefonoPrincipal() {
        if (telefonos == null || telefonos.isEmpty()) {
            return "No disponible";
        }

        return telefonos.stream()
                .filter(Telefono::isPrincipal)
                .map(Telefono::getNumero)
                .findFirst()
                .orElseGet(() -> telefonos.get(0).getNumero());
    }

    @Transient
    @Schema(description = "Indica si el usuario tiene teléfonos registrados",
            example = "true",
            accessMode = Schema.AccessMode.READ_ONLY)
    public boolean tieneTelefonos() {
        return telefonos != null && !telefonos.isEmpty();
    }

    @Transient
    @Schema(description = "Nombre del rol del usuario",
            example = "ROLE_CLIENTE",
            accessMode = Schema.AccessMode.READ_ONLY)
    public String getRolNombre() {
        return rol != null ? rol.getNombre() : null;
    }

    @Transient
    @Schema(description = "Indica si el usuario tiene rol de cliente",
            example = "true",
            accessMode = Schema.AccessMode.READ_ONLY)
    public boolean isRoleCliente() {
        return rol != null && "ROLE_CLIENTE".equals(rol.getNombre());
    }

    @Transient
    @Schema(description = "Indica si el usuario tiene rol de barbero",
            example = "false",
            accessMode = Schema.AccessMode.READ_ONLY)
    public boolean isRoleBarbero() {
        return rol != null && "ROLE_BARBERO".equals(rol.getNombre());
    }

    @Transient
    @Schema(description = "Indica si el usuario tiene rol de administrador",
            example = "false",
            accessMode = Schema.AccessMode.READ_ONLY)
    public boolean isRoleAdmin() {
        return rol != null && "ROLE_ADMIN".equals(rol.getNombre());
    }

    /**
     * Método helper para añadir teléfono
     */
    public void addTelefono(Telefono telefono) {
        telefonos.add(telefono);
        telefono.setUsuario(this);
    }

    /**
     * Método helper para eliminar teléfono
     */
    public void removeTelefono(Telefono telefono) {
        telefonos.remove(telefono);
        telefono.setUsuario(null);
    }

    /**
     * Método para obtener un teléfono específico por tipo
     */
    @Transient
    public String getTelefonoPorTipo(String tipo) {
        if (telefonos == null || telefonos.isEmpty()) {
            return null;
        }

        return telefonos.stream()
                .filter(t -> tipo.equals(t.getTipo()))
                .map(Telefono::getNumero)
                .findFirst()
                .orElse(null);
    }
}