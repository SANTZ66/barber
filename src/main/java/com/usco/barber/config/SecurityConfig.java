package com.usco.barber.config;

import com.usco.barber.config.JwtAuthenticationFilter;
import com.usco.barber.config.JwtTokenProvider;
import com.usco.barber.oauth2.OAuth2AuthenticationSuccessHandler;
import com.usco.barber.oauth2.OAuth2UserService;
import com.usco.barber.service.CustomUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtTokenProvider jwtTokenProvider;
    private final OAuth2UserService oAuth2UserService;
    private final OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler;

    public SecurityConfig(CustomUserDetailsService userDetailsService,
                          JwtTokenProvider jwtTokenProvider,
                          OAuth2UserService oAuth2UserService,
                          OAuth2AuthenticationSuccessHandler oAuth2AuthenticationSuccessHandler) {
        this.userDetailsService = userDetailsService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.oAuth2UserService = oAuth2UserService;
        this.oAuth2AuthenticationSuccessHandler = oAuth2AuthenticationSuccessHandler;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @Bean
    public JwtAuthenticationFilter jwtAuthenticationFilter() {
        return new JwtAuthenticationFilter(jwtTokenProvider);
    }

    // Seguridad para API REST (JWT)
    @Bean
    @Order(1)
    public SecurityFilterChain apiFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/api/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Rutas públicas de API
                        .requestMatchers("/api/auth/**", "/api/disponibilidad/**", "/api/test/**").permitAll()

                        // Rutas protegidas por rol
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/barbero/**").hasRole("BARBERO")
                        .requestMatchers("/api/cliente/**").hasRole("CLIENTE")

                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter(), UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Seguridad para login web (formulario + OAuth2)
    @Bean
    @Order(2)
    public SecurityFilterChain formLoginFilterChain(HttpSecurity http) throws Exception {
        http
                .securityMatcher("/**")
                .csrf(csrf -> csrf
                        .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .ignoringRequestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html")
                )
                .authorizeHttpRequests(auth -> auth
                        // Rutas públicas
                        .requestMatchers("/", "/registro", "/login", "/css/**", "/js/**", "/images/**",
                                "/oauth2/**", "/login/oauth2/**", "/servicios/**",
                                "/uploads/**", "/uploads/barberos/**", "/uploads/servicios/**","/error/**", "/error").permitAll()

                        // Rutas de Swagger - PÚBLICAS (TODAS LAS VARIACIONES)
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/swagger-ui/index.html",
                                "/v3/api-docs/**", "/v3/api-docs", "/v3/api-docs.yaml",
                                "/swagger-resources/**", "/webjars/**", "/swagger-config/**",
                                "/api-docs/**", "/api-docs.yaml").permitAll()

                        // Rutas de API de prueba - PÚBLICAS para testing
                        .requestMatchers("/api/test/**").permitAll()

                        // Rutas específicas de admin
                        .requestMatchers("/admin/**").hasRole("ADMIN")

                        // Rutas específicas de barbero
                        .requestMatchers("/barbero/**").hasRole("BARBERO")

                        // Rutas específicas de cliente
                        .requestMatchers("/cliente/**", "/carrito/**", "/pagos/**").hasRole("CLIENTE")

                        // Ruta de redirección de órdenes - accesible por ADMIN, BARBERO y CLIENTE
                        .requestMatchers("/ordenes").hasAnyRole("ADMIN", "BARBERO", "CLIENTE")

                        // Rutas de órdenes específicas por rol
                        .requestMatchers("/ordenes/lista", "/ordenes/nueva", "/ordenes/*/detalle").hasRole("CLIENTE")

                        // Perfil accesible por CLIENTE y BARBERO
                        .requestMatchers("/perfil/**").hasAnyRole("CLIENTE", "BARBERO")

                        .anyRequest().authenticated()
                )
                .formLogin(form -> form
                        .loginPage("/login")
                        .loginProcessingUrl("/login")
                        .defaultSuccessUrl("/redirect", true)
                        .failureUrl("/login?error=true")
                        .permitAll()
                )
                .oauth2Login(oauth2 -> oauth2
                        .loginPage("/login")
                        .userInfoEndpoint(userInfo -> userInfo.userService(oAuth2UserService))
                        .successHandler(oAuth2AuthenticationSuccessHandler)
                )
                .logout(logout -> logout
                        .logoutUrl("/logout")
                        .logoutSuccessUrl("/login?logout")
                        .permitAll()
                )
                .userDetailsService(userDetailsService);

        return http.build();
    }
}
