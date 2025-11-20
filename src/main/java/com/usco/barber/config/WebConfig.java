package com.usco.barber.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.support.ResourceBundleMessageSource;
import org.springframework.web.servlet.LocaleResolver;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.i18n.LocaleChangeInterceptor;
import org.springframework.web.servlet.i18n.SessionLocaleResolver;

import java.util.Locale;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Configurar recursos estáticos para uploads
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:src/main/resources/static/uploads/")
                .setCachePeriod(3600);

        // Específico para barberos
        registry.addResourceHandler("/uploads/barberos/**")
                .addResourceLocations("file:src/main/resources/static/uploads/barberos/")
                .setCachePeriod(3600);

        // Específico para servicios
        registry.addResourceHandler("/uploads/servicios/**")
                .addResourceLocations("file:src/main/resources/static/uploads/servicios/")
                .setCachePeriod(3600);
    }

    // ============ CONFIGURACIÓN DE INTERNACIONALIZACIÓN ============

    /**
     * Configuración del MessageSource para cargar los archivos de mensajes
     */
    @Bean
    public ResourceBundleMessageSource messageSource() {
        ResourceBundleMessageSource messageSource = new ResourceBundleMessageSource();
        messageSource.setBasename("messages"); // Busca archivos messages_*.properties
        messageSource.setDefaultEncoding("UTF-8");
        messageSource.setUseCodeAsDefaultMessage(true); // Si no encuentra la clave, usa la clave como mensaje
        messageSource.setFallbackToSystemLocale(false); // No usar locale del sistema
        return messageSource;
    }

    /**
     * Resolver de locale - determina el idioma actual
     * Español como idioma por defecto
     */
    @Bean
    public LocaleResolver localeResolver() {
        SessionLocaleResolver localeResolver = new SessionLocaleResolver();
        localeResolver.setDefaultLocale(new Locale("es", "ES")); // Español por defecto
        return localeResolver;
    }

    /**
     * Interceptor para cambiar el idioma mediante parámetro en la URL
     * Ejemplo: ?lang=en, ?lang=pt, ?lang=es
     */
    @Bean
    public LocaleChangeInterceptor localeChangeInterceptor() {
        LocaleChangeInterceptor interceptor = new LocaleChangeInterceptor();
        interceptor.setParamName("lang"); // Parámetro para cambiar idioma
        return interceptor;
    }

    /**
     * Registrar el interceptor de cambio de idioma
     */
    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(localeChangeInterceptor());
    }
}
