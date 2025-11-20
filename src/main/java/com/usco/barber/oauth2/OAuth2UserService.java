package com.usco.barber.oauth2;

import com.usco.barber.model.Rol;
import com.usco.barber.model.Usuario;
import com.usco.barber.repository.RolRepository;
import com.usco.barber.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.InternalAuthenticationServiceException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Collections;
import java.util.Optional;
import java.util.UUID;

@Service
public class OAuth2UserService extends DefaultOAuth2UserService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private RolRepository rolRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest oAuth2UserRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(oAuth2UserRequest);

        try {
            return processOAuth2User(oAuth2UserRequest, oAuth2User);
        } catch (AuthenticationException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new InternalAuthenticationServiceException(ex.getMessage(), ex.getCause());
        }
    }

    private OAuth2User processOAuth2User(OAuth2UserRequest oAuth2UserRequest, OAuth2User oAuth2User) {
        OAuth2UserInfo oAuth2UserInfo = OAuth2UserInfoFactory.getOAuth2UserInfo(
                oAuth2UserRequest.getClientRegistration().getRegistrationId(),
                oAuth2User.getAttributes());

        if(StringUtils.isEmpty(oAuth2UserInfo.getEmail())) {
            throw new OAuth2AuthenticationProcessingException("Email not found from OAuth2 provider");
        }

        Optional<Usuario> userOptional = usuarioRepository.findByCorreo(oAuth2UserInfo.getEmail());
        Usuario usuario;

        if(userOptional.isPresent()) {
            usuario = userOptional.get();
            // Actualizar usuario si es necesario
            usuario = updateExistingUser(usuario, oAuth2UserInfo);
        } else {
            usuario = registerNewUser(oAuth2UserRequest, oAuth2UserInfo);
        }

        return new DefaultOAuth2User(
                Collections.singletonList(new SimpleGrantedAuthority(usuario.getRol().getNombre())),
                oAuth2User.getAttributes(),
                "email");
    }

    private Usuario registerNewUser(OAuth2UserRequest oAuth2UserRequest, OAuth2UserInfo oAuth2UserInfo) {
        Usuario usuario = new Usuario();

        usuario.setCorreo(oAuth2UserInfo.getEmail());
        usuario.setNombre(oAuth2UserInfo.getName());
        // Generar contraseña aleatoria para usuarios OAuth2
        usuario.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));

        // Asignar rol de ROLE_CLIENTE por defecto para usuarios OAuth2
        Rol rolCliente = rolRepository.findByNombre("ROLE_CLIENTE")
                .orElseThrow(() -> new RuntimeException("Error: Rol ROLE_CLIENTE no encontrado."));
        usuario.setRol(rolCliente);

        // Guardar información adicional si está disponible
        // Por ejemplo, si Google proporciona un número de teléfono
        // usuario.setTelefono((String) oAuth2UserInfo.getAttributes().get("phone"));

        return usuarioRepository.save(usuario);
    }

    private Usuario updateExistingUser(Usuario usuario, OAuth2UserInfo oAuth2UserInfo) {
        usuario.setNombre(oAuth2UserInfo.getName());
        // Actualizar otros campos si es necesario
        return usuarioRepository.save(usuario);
    }
}
