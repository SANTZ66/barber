document.addEventListener('DOMContentLoaded', function() {
    inicializarDetalleBarbero();
    configurarAnimaciones();
    configurarInteracciones();
    configurarEfectosVisuales();
    crearParticulasFlotantes();
});

// ===== INICIALIZACIÓN PRINCIPAL =====
function inicializarDetalleBarbero() {
    console.log('🎯 Detalle de Barbero inicializado');

    // Configurar contadores animados
    configurarContadoresAnimados();

    // Configurar tooltips
    configurarTooltips();

    // Configurar efectos de hover
    configurarEfectosHover();

    // Auto-cerrar alertas
    configurarAutoCerrarAlertas();

    // Configurar animaciones de entrada
    configurarAnimacionesEntrada();
}

// ===== ANIMACIONES DE ENTRADA =====
function configurarAnimacionesEntrada() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Añadir delay escalonado
                setTimeout(() => {
                    entry.target.classList.add('animate-in');

                    // Efectos especiales para elementos específicos
                    if (entry.target.classList.contains('contact-item')) {
                        entry.target.style.setProperty('--delay', `${index * 0.1}s`);
                    }

                    if (entry.target.classList.contains('table-row')) {
                        entry.target.style.setProperty('--row-index', index);
                    }
                }, index * 100);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observar elementos para animaciones
    const elementos = document.querySelectorAll(`
        .barbero-info-card,
        .citas-card,
        .contact-item,
        .table-row,
        .status-badge,
        .action-btn
    `);

    elementos.forEach(elemento => observer.observe(elemento));
}

// ===== CONTADORES ANIMADOS =====
function configurarContadoresAnimados() {
    const contadores = document.querySelectorAll('.stat-number');

    contadores.forEach(contador => {
        const valorFinal = parseInt(contador.textContent) || 0;

        if (valorFinal > 0) {
            animarContador(contador, 0, valorFinal, 2000);
        }
    });
}

function animarContador(elemento, inicio, fin, duracion) {
    elemento.textContent = '0';

    const incremento = fin / (duracion / 16);
    let valorActual = inicio;

    const timer = setInterval(() => {
        valorActual += incremento;

        if (valorActual >= fin) {
            valorActual = fin;
            clearInterval(timer);

            // Efecto de celebración al completar
            elemento.classList.add('glow-effect');
            setTimeout(() => {
                elemento.classList.remove('glow-effect');
            }, 2000);
        }

        elemento.textContent = Math.floor(valorActual);
    }, 16);
}

// ===== TOOLTIPS PERSONALIZADOS =====
function configurarTooltips() {
    const elementosTooltip = document.querySelectorAll('[data-tooltip]');
    let tooltipActual = null;

    elementosTooltip.forEach(elemento => {
        elemento.addEventListener('mouseenter', function(e) {
            mostrarTooltip(e, this.getAttribute('data-tooltip'));
        });

        elemento.addEventListener('mouseleave', function() {
            ocultarTooltip();
        });

        elemento.addEventListener('mousemove', function(e) {
            actualizarPosicionTooltip(e);
        });
    });
}

function mostrarTooltip(evento, texto) {
    ocultarTooltip(); // Limpiar tooltip anterior

    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.textContent = texto;

    document.body.appendChild(tooltip);
    tooltipActual = tooltip;

    // Posicionar tooltip
    actualizarPosicionTooltip(evento);

    // Mostrar con animación
    requestAnimationFrame(() => {
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translateY(0) scale(1)';
    });
}

function actualizarPosicionTooltip(evento) {
    if (!tooltipActual) return;

    const tooltip = tooltipActual;
    const rect = tooltip.getBoundingClientRect();

    let left = evento.clientX - rect.width / 2;
    let top = evento.clientY - rect.height - 10;

    // Ajustar si se sale de la pantalla
    if (left < 10) left = 10;
    if (left + rect.width > window.innerWidth - 10) {
        left = window.innerWidth - rect.width - 10;
    }
    if (top < 10) top = evento.clientY + 10;

    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

function ocultarTooltip() {
    if (tooltipActual) {
        tooltipActual.style.opacity = '0';
        tooltipActual.style.transform = 'translateY(10px) scale(0.8)';

        setTimeout(() => {
            if (tooltipActual && tooltipActual.parentNode) {
                tooltipActual.remove();
            }
            tooltipActual = null;
        }, 300);
    }
}

// ===== EFECTOS DE HOVER AVANZADOS =====
function configurarEfectosHover() {
    // Efecto para tarjetas principales
    const tarjetas = document.querySelectorAll('.barbero-info-card, .citas-card');
    tarjetas.forEach(tarjeta => {
        tarjeta.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
            this.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.4)';

            // Efecto de brillo en el borde
            this.style.borderColor = 'var(--primary-gold)';
        });

        tarjeta.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
            this.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.3)';
            this.style.borderColor = 'var(--border-color)';
        });
    });

    // Efecto para filas de tabla
    const filasTabla = document.querySelectorAll('.table-row');
    filasTabla.forEach((fila, index) => {
        fila.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(15px) scale(1.02)';
            this.style.background = 'rgba(212, 175, 55, 0.1)';
            this.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.2)';

            // Efecto de onda
            crearEfectoOnda(this);
        });

        fila.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0) scale(1)';
            this.style.background = 'transparent';
            this.style.boxShadow = 'none';
        });
    });

    // Efecto para elementos de contacto
    const elementosContacto = document.querySelectorAll('.contact-item');
    elementosContacto.forEach(elemento => {
        elemento.addEventListener('mouseenter', function() {
            const icono = this.querySelector('i');
            if (icono) {
                icono.style.transform = 'scale(1.2) rotate(10deg)';
                icono.style.boxShadow = '0 8px 20px rgba(212, 175, 55, 0.4)';
            }
        });

        elemento.addEventListener('mouseleave', function() {
            const icono = this.querySelector('i');
            if (icono) {
                icono.style.transform = 'scale(1) rotate(0deg)';
                icono.style.boxShadow = '0 4px 15px rgba(212, 175, 55, 0.3)';
            }
        });
    });
}

// ===== EFECTO DE ONDA =====
function crearEfectoOnda(elemento) {
    const onda = document.createElement('div');
    onda.style.cssText = `
        position: absolute;
        top: 50%;
        left: 0;
        width: 4px;
        height: 4px;
        background: var(--primary-gold);
        border-radius: 50%;
        transform: translateY(-50%);
        animation: ondaExpansion 0.6s ease-out;
        pointer-events: none;
        z-index: 10;
    `;

    elemento.style.position = 'relative';
    elemento.appendChild(onda);

    // Crear animación de onda
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ondaExpansion {
            0% {
                width: 4px;
                height: 4px;
                opacity: 1;
            }
            100% {
                width: 100%;
                height: 2px;
                opacity: 0;
            }
        }
    `;

    if (!document.getElementById('onda-styles')) {
        style.id = 'onda-styles';
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if (onda.parentNode) {
            onda.remove();
        }
    }, 600);
}

// ===== EFECTOS VISUALES AVANZADOS =====
function configurarEfectosVisuales() {
    // Efecto de respiración para el avatar
    const avatar = document.querySelector('.avatar-container');
    if (avatar) {
        setInterval(() => {
            avatar.style.transform = 'scale(1.05)';
            setTimeout(() => {
                avatar.style.transform = 'scale(1)';
            }, 1000);
        }, 3000);
    }

    // Efecto de destello para badges
    const badges = document.querySelectorAll('.status-badge');
    badges.forEach(badge => {
        setInterval(() => {
            badge.style.boxShadow = '0 0 30px rgba(212, 175, 55, 0.6)';
            setTimeout(() => {
                badge.style.boxShadow = '0 0 20px rgba(212, 175, 55, 0.2)';
            }, 500);
        }, 4000 + Math.random() * 2000);
    });

    // Efecto de typing para el nombre del barbero
    const nombreBarbero = document.querySelector('.barbero-name');
    if (nombreBarbero) {
        configurarEfectoTyping(nombreBarbero);
    }
}

function configurarEfectoTyping(elemento) {
    const textoOriginal = elemento.textContent;
    elemento.textContent = '';

    let i = 0;
    const timer = setInterval(() => {
        elemento.textContent += textoOriginal.charAt(i);
        i++;

        if (i >= textoOriginal.length) {
            clearInterval(timer);

            // Efecto de brillo al completar
            elemento.style.textShadow = '0 0 20px var(--primary-gold)';
            setTimeout(() => {
                elemento.style.textShadow = 'none';
            }, 1000);
        }
    }, 100);
}

// ===== PARTÍCULAS FLOTANTES =====
function crearParticulasFlotantes() {
    const contenedorParticulas = document.createElement('div');
    contenedorParticulas.className = 'particle-container';
    document.body.appendChild(contenedorParticulas);

    function crearParticula() {
        const particula = document.createElement('div');
        particula.className = 'particle';

        // Posición inicial aleatoria
        const x = Math.random() * window.innerWidth;
        const tamaño = Math.random() * 4 + 2;
        const duracion = Math.random() * 3 + 5;
        const delay = Math.random() * 2;

        particula.style.cssText = `
            left: ${x}px;
            width: ${tamaño}px;
            height: ${tamaño}px;
            animation-duration: ${duracion}s;
            animation-delay: ${delay}s;
        `;

        contenedorParticulas.appendChild(particula);

        // Remover partícula después de la animación
        setTimeout(() => {
            if (particula.parentNode) {
                particula.remove();
            }
        }, (duracion + delay) * 1000);
    }

    // Crear partículas periódicamente
    setInterval(crearParticula, 800);

    // Crear algunas partículas iniciales
    for (let i = 0; i < 5; i++) {
        setTimeout(crearParticula, i * 200);
    }
}

// ===== CONFIGURAR INTERACCIONES =====
function configurarInteracciones() {
    // Confirmación mejorada para formularios
    const formsAccion = document.querySelectorAll('form[action*="activar-barbero"], form[action*="desactivar-barbero"]');
    formsAccion.forEach(form => {
        form.addEventListener('submit', function(e) {
            const boton = this.querySelector('button[type="submit"]');
            if (boton) {
                // Efecto de loading
                boton.classList.add('loading');
                boton.disabled = true;

                const textoOriginal = boton.innerHTML;
                boton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

                // Simular procesamiento
                setTimeout(() => {
                    boton.classList.remove('loading');
                    boton.disabled = false;
                    boton.innerHTML = textoOriginal;
                }, 3000);
            }
        });
    });

    // Efecto de click para botones
    const botones = document.querySelectorAll('.btn, .action-btn');
    botones.forEach(boton => {
        boton.addEventListener('click', function(e) {
            crearEfectoRipple(e, this);
        });
    });

    // Configurar modales con efectos
    configurarModalesAvanzados();

    // Configurar efectos de scroll
    configurarEfectosScroll();
}

// ===== EFECTO RIPPLE =====
function crearEfectoRipple(evento, elemento) {
    const rect = elemento.getBoundingClientRect();
    const x = evento.clientX - rect.left;
    const y = evento.clientY - rect.top;

    const ripple = document.createElement('div');
    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleEffect 0.6s linear;
        left: ${x - 10}px;
        top: ${y - 10}px;
        width: 20px;
        height: 20px;
        pointer-events: none;
    `;

    elemento.style.position = 'relative';
    elemento.style.overflow = 'hidden';
    elemento.appendChild(ripple);

    // Crear animación si no existe
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes rippleEffect {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.remove();
        }
    }, 600);
}

// ===== MODALES AVANZADOS =====
function configurarModalesAvanzados() {
    const modales = document.querySelectorAll('.modal');

    modales.forEach(modal => {
        modal.addEventListener('show.bs.modal', function() {
            // Efecto de entrada personalizado
            this.style.animation = 'modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)';

            // Crear efecto de partículas en el modal
            crearParticulasModal(this);
        });

        modal.addEventListener('hide.bs.modal', function() {
            // Efecto de salida
            this.style.animation = 'modalSlideOut 0.3s ease-in';
        });
    });

    // Agregar animación de salida
    if (!document.getElementById('modal-exit-styles')) {
        const style = document.createElement('style');
        style.id = 'modal-exit-styles';
        style.textContent = `
            @keyframes modalSlideOut {
                from {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
                to {
                    opacity: 0;
                    transform: translateY(-50px) scale(0.9);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function crearParticulasModal(modal) {
    const contenido = modal.querySelector('.modal-content');
    if (!contenido) return;

    for (let i = 0; i < 10; i++) {
        setTimeout(() => {
            const particula = document.createElement('div');
            particula.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: var(--primary-gold);
                border-radius: 50%;
                opacity: 0.7;
                pointer-events: none;
                z-index: 1000;
                animation: modalParticle 2s ease-out forwards;
            `;

            const x = Math.random() * contenido.offsetWidth;
            const y = Math.random() * contenido.offsetHeight;

            particula.style.left = x + 'px';
            particula.style.top = y + 'px';

            contenido.style.position = 'relative';
            contenido.appendChild(particula);

            setTimeout(() => {
                if (particula.parentNode) {
                    particula.remove();
                }
            }, 2000);
        }, i * 200);
    }

    // Crear animación para partículas del modal
    if (!document.getElementById('modal-particle-styles')) {
        const style = document.createElement('style');
        style.id = 'modal-particle-styles';
        style.textContent = `
            @keyframes modalParticle {
                0% {
                    transform: scale(0) rotate(0deg);
                    opacity: 0;
                }
                50% {
                    transform: scale(1) rotate(180deg);
                    opacity: 0.7;
                }
                100% {
                    transform: scale(0) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== EFECTOS DE SCROLL =====
function configurarEfectosScroll() {
    let ticking = false;

    function actualizarScroll() {
        const scrollY = window.pageYOffset;
        const elementos = document.querySelectorAll('.barbero-info-card, .citas-card');

        elementos.forEach((elemento, index) => {
            const rect = elemento.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

            if (isVisible) {
                const scrollProgress = (window.innerHeight - rect.top) / window.innerHeight;
                const transform = Math.max(0, (1 - scrollProgress) * 20);

                elemento.style.transform = `translateY(${transform}px)`;
                elemento.style.opacity = Math.min(1, scrollProgress + 0.3);
            }
        });

        ticking = false;
    }

    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(actualizarScroll);
            ticking = true;
        }
    }

    window.addEventListener('scroll', requestTick);

    // Ejecutar una vez al cargar
    actualizarScroll();
}

// ===== AUTO-CERRAR ALERTAS =====
function configurarAutoCerrarAlertas() {
    const alertas = document.querySelectorAll('.alert-custom');

    alertas.forEach(alerta => {
        // Barra de progreso para el auto-cierre
        const barraProgreso = document.createElement('div');
        barraProgreso.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            height: 3px;
            background: var(--primary-gold);
            animation: alertProgress 5s linear forwards;
        `;

        alerta.style.position = 'relative';
        alerta.appendChild(barraProgreso);

        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.style.animation = 'slideOutUp 0.5s ease-in forwards';
                setTimeout(() => {
                    alerta.remove();
                }, 500);
            }
        }, 5000);
    });

    // Crear animación para la barra de progreso
    if (!document.getElementById('alert-progress-styles')) {
        const style = document.createElement('style');
        style.id = 'alert-progress-styles';
        style.textContent = `
            @keyframes alertProgress {
                from { width: 100%; }
                to { width: 0%; }
            }
            
            @keyframes slideOutUp {
                from {
                    opacity: 1;
                    transform: translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateY(-100%);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== CONFIGURAR ANIMACIONES GENERALES =====
function configurarAnimaciones() {
    // Animación de carga de página
    document.body.style.opacity = '0';

    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);

    // Observer para animaciones al hacer scroll
    const observerOpciones = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-visible');

                // Animaciones especiales para ciertos elementos
                if (entry.target.classList.contains('stat-number')) {
                    const valor = parseInt(entry.target.textContent);
                    if (valor > 0) {
                        animarContador(entry.target, 0, valor, 1500);
                    }
                }
            }
        });
    }, observerOpciones);

    // Observar todos los elementos animables
    const elementosAnimables = document.querySelectorAll(`
        .page-header,
        .barbero-info-card,
        .citas-card,
        .contact-item,
        .table-row,
        .action-btn,
        .status-badge,
        .stat-number
    `);

    elementosAnimables.forEach(elemento => {
        observer.observe(elemento);
    });
}

// ===== UTILIDADES ADICIONALES =====
function crearEfectoConfeti() {
    const colores = ['#D4AF37', '#FFD700', '#FFA500', '#FF6347'];

    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const confeti = document.createElement('div');
            confeti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colores[Math.floor(Math.random() * colores.length)]};
                left: ${Math.random() * 100}vw;
                top: -10px;
                z-index: 9999;
                animation: confetiFall ${Math.random() * 3 + 2}s linear forwards;
                transform: rotate(${Math.random() * 360}deg);
                pointer-events: none;
            `;

            document.body.appendChild(confeti);

            setTimeout(() => {
                if (confeti.parentNode) {
                    confeti.remove();
                }
            }, 5000);
        }, i * 100);
    }

    // Crear animación de confeti
    if (!document.getElementById('confeti-styles')) {
        const style = document.createElement('style');
        style.id = 'confeti-styles';
        style.textContent = `
            @keyframes confetiFall {
                to {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== FUNCIONES DE UTILIDAD =====
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notificacion = document.createElement('div');
    notificacion.className = `notification notification-${tipo}`;
    notificacion.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${tipo === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
            <span>${mensaje}</span>
        </div>
    `;

    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        color: var(--text-light);
        padding: 1rem 1.5rem;
        border-radius: 12px;
        border: 1px solid var(--${tipo === 'success' ? 'success-green' : 'danger-red'});
        z-index: 10000;
        animation: notificationSlideIn 0.5s ease-out;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    `;

    document.body.appendChild(notificacion);

    setTimeout(() => {
        notificacion.style.animation = 'notificationSlideOut 0.5s ease-in forwards';
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.remove();
            }
        }, 500);
    }, 3000);

    // Crear animaciones para notificaciones
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes notificationSlideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes notificationSlideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            
            .notification-content {
                display: flex;
                align-items: center;
                gap: 0.75rem;
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== MANEJO DE ERRORES =====
window.addEventListener('error', function(e) {
    console.error('❌ Error en detalle de barbero:', e.error);
    mostrarNotificacion('Ha ocurrido un error inesperado', 'error');
});

// ===== OPTIMIZACIÓN DE RENDIMIENTO =====
function optimizarRendimiento() {
    // Lazy loading para imágenes
    const imagenes = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });

    imagenes.forEach(img => imageObserver.observe(img));

    // Debounce para eventos de scroll
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
        if (scrollTimer !== null) {
            clearTimeout(scrollTimer);
        }
        scrollTimer = setTimeout(() => {
            // Lógica de scroll optimizada
        }, 150);
    });
}

// ===== FUNCIONES GLOBALES =====
window.detalleBarberoUtils = {
    mostrarNotificacion,
    crearEfectoConfeti,
    animarContador,
    crearEfectoRipple,
    mostrarTooltip,
    ocultarTooltip
};

// Inicializar optimizaciones
optimizarRendimiento();

// ===== EASTER EGGS =====
let clickCount = 0;
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('barbero-name')) {
        clickCount++;
        if (clickCount === 5) {
            crearEfectoConfeti();
            mostrarNotificacion('¡Has encontrado un easter egg! 🎉', 'success');
            clickCount = 0;
        }
    }
});

console.log('🎨 Detalle de Barbero cargado con efectos avanzados');
