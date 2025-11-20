/**
 * Dashboard Cliente JavaScript
 * Funcionalidades para el dashboard del cliente
 */

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar todas las funcionalidades
    initDateTime();
    initCardAnimations();
    initAlerts();
    initTooltips();
    initLoadingStates();

    console.log('Dashboard Cliente inicializado correctamente');
});

/**
 * Inicializar fecha y hora en tiempo real
 */
function initDateTime() {
    const dateTimeElement = document.getElementById('current-date-time');

    if (dateTimeElement) {
        function updateDateTime() {
            const now = new Date();
            const options = {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                timeZone: 'America/Bogota'
            };

            const formattedDate = now.toLocaleDateString('es-CO', options);
            dateTimeElement.textContent = formattedDate;
        }

        // Actualizar inmediatamente
        updateDateTime();

        // Actualizar cada segundo
        setInterval(updateDateTime, 1000);
    }
}

/**
 * Inicializar animaciones de las tarjetas
 */
function initCardAnimations() {
    const cards = document.querySelectorAll('.card');

    // Observador de intersección para animaciones al hacer scroll
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    cards.forEach((card, index) => {
        // Configurar estado inicial para animación
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;

        // Observar la tarjeta
        observer.observe(card);

        // Efectos de hover mejorados
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });
}

/**
 * Manejo mejorado de alertas
 */
function initAlerts() {
    const alerts = document.querySelectorAll('.alert');

    alerts.forEach(alert => {
        // Auto-dismiss después de 5 segundos
        setTimeout(() => {
            if (alert && alert.parentNode) {
                const bsAlert = new bootstrap.Alert(alert);
                bsAlert.close();
            }
        }, 5000);

        // Agregar animación de entrada
        alert.style.animation = 'slideInDown 0.5s ease-out';
    });
}

/**
 * Inicializar tooltips de Bootstrap
 */
function initTooltips() {
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

/**
 * Estados de carga para botones
 */
function initLoadingStates() {
    const buttons = document.querySelectorAll('.btn');

    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            // Solo aplicar loading state a enlaces que navegan
            if (this.tagName === 'A' && this.href) {
                showLoadingState(this);
            }
        });
    });
}

/**
 * Mostrar estado de carga en botón
 */
function showLoadingState(button) {
    const originalText = button.innerHTML;
    const loadingText = '<i class="bi bi-hourglass-split me-2"></i>Cargando...';

    button.innerHTML = loadingText;
    button.disabled = true;
    button.style.pointerEvents = 'none';

    // Restaurar después de un tiempo máximo
    setTimeout(() => {
        button.innerHTML = originalText;
        button.disabled = false;
        button.style.pointerEvents = 'auto';
    }, 3000);
}

/**
 * Función para mostrar notificaciones personalizadas
 */
function showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
    notification.style.cssText = `
        top: 20px;
        right: 20px;
        z-index: 9999;
        min-width: 300px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    `;

    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    document.body.appendChild(notification);

    // Auto-remove
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, duration);
}

/**
 * Función para validar navegación
 */
function validateNavigation(url) {
    // Mostrar indicador de carga global
    showGlobalLoader();

    // Simular validación
    setTimeout(() => {
        hideGlobalLoader();
        window.location.href = url;
    }, 500);
}

/**
 * Mostrar loader global
 */
function showGlobalLoader() {
    if (!document.getElementById('global-loader')) {
        const loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.innerHTML = `
            <div class="d-flex justify-content-center align-items-center position-fixed w-100 h-100" 
                 style="top: 0; left: 0; background: rgba(255,255,255,0.9); z-index: 9999;">
                <div class="spinner-border text-primary" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
            </div>
        `;
        document.body.appendChild(loader);
    }
}

/**
 * Ocultar loader global
 */
function hideGlobalLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.remove();
    }
}

/**
 * Funciones de utilidad
 */
const DashboardUtils = {
    // Formatear fecha
    formatDate: function(date) {
        return new Intl.DateTimeFormat('es-CO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        }).format(date);
    },

    // Formatear hora
    formatTime: function(date) {
        return new Intl.DateTimeFormat('es-CO', {
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    },

    // Validar si es horario de atención
    isBusinessHours: function() {
        const now = new Date();
        const hour = now.getHours();
        const day = now.getDay();

        // Lunes a Sábado, 8 AM a 6 PM
        return day >= 1 && day <= 6 && hour >= 8 && hour < 18;
    },

    // Mostrar mensaje de horario
    showBusinessHoursMessage: function() {
        if (!this.isBusinessHours()) {
            showNotification(
                'Estamos fuera del horario de atención. Nuestro horario es de Lunes a Sábado de 8:00 AM a 6:00 PM',
                'warning',
                5000
            );
        }
    }
};

// Verificar horario de atención al cargar
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        DashboardUtils.showBusinessHoursMessage();
    }, 2000);
});

/**
 * Manejo de errores global
 */
window.addEventListener('error', function(e) {
    console.error('Error en Dashboard Cliente:', e.error);
    showNotification('Ha ocurrido un error inesperado. Por favor, recarga la página.', 'danger');
});

/**
 * Animaciones CSS adicionales
 */
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInDown {
        from {
            transform: translate3d(0, -100%, 0);
            visibility: visible;
        }
        to {
            transform: translate3d(0, 0, 0);
        }
    }
    
    @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
    }
    
    .pulse-animation {
        animation: pulse 2s infinite;
    }
`;
document.head.appendChild(style);
