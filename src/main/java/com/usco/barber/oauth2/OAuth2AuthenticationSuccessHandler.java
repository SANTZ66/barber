package com.usco.barber.oauth2;

import com.usco.barber.model.Usuario;
import com.usco.barber.repository.UsuarioRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;

@Component
public class OAuth2AuthenticationSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {

        if (authentication instanceof OAuth2AuthenticationToken) {
            OAuth2User oauth2User = ((OAuth2AuthenticationToken) authentication).getPrincipal();
            String email = oauth2User.getAttribute("email");

            // Usa el nuevo método que carga los teléfonos
            Optional<Usuario> usuarioOpt = usuarioRepository.findByCorreoWithTelefonos(email);
            if (usuarioOpt.isPresent()) {
                Usuario usuario = usuarioOpt.get();

                // Si el teléfono principal no está configurado, redirigir a completar perfil
                String telefonoPrincipal = usuario.getTelefonoPrincipal();
                if (telefonoPrincipal == null || telefonoPrincipal.isEmpty()) {
                    getRedirectStrategy().sendRedirect(request, response, "/cliente/completar-perfil");
                    return;
                }
            }
        }

        // Si todo está completo, redirigir al dashboard
        getRedirectStrategy().sendRedirect(request, response, "/cliente/dashboard");
    }
}



