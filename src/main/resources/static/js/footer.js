// ==============================================
// FOOTER FUNCTIONALITY
// ==============================================

// Variables globales
let backToTopBtn;
let currentYear;

// ==============================================
// INICIALIZACIÓN DEL FOOTER
// ==============================================
function initFooter() {
    // Seleccionar elementos
    backToTopBtn = document.getElementById('back-to-top');
    currentYear = document.getElementById('current-year');

    // Configurar año actual
    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    // Inicializar funcionalidades
    initBackToTop();
    initFooterAnimations();
    initSocialLinks();
}

// ==============================================
// BOTÓN VOLVER ARRIBA
// ==============================================
function initBackToTop() {
    if (!backToTopBtn) return;

    // Mostrar/ocultar botón según scroll
    function toggleBackToTop() {
        if (window.pageYOffset > 300) {
            backToTopBtn.classList.add('visible');
        } else {
            backToTopBtn.classList.remove('visible');
        }
    }

    // Event listener para scroll
    window.addEventListener('scroll', debounce(toggleBackToTop, 100));

    // Event listener para click
    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        // Efecto visual
        backToTopBtn.style.transform = 'translateY(-5px) scale(0.95)';
        setTimeout(() => {
            backToTopBtn.style.transform = '';
        }, 150);
    });

    // Verificar estado inicial
    toggleBackToTop();
}

// ==============================================
// ANIMACIONES DEL FOOTER
// ==============================================
function initFooterAnimations() {
    // Intersection Observer para animaciones
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, observerOptions);

    // Observar secciones del footer
    document.querySelectorAll('.footer-section').forEach(section => {
        observer.observe(section);
    });
}

// ==============================================
// ENLACES SOCIALES
// ==============================================
function initSocialLinks() {
    const socialLinks = document.querySelectorAll('.social-link');

    socialLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            // Si el href es "#", prevenir navegación
            if (link.getAttribute('href') === '#') {
                e.preventDefault();

                // Mostrar mensaje de que próximamente estará disponible
                showNotification('Próximamente disponible', 'info');
            }

            // Efecto visual
            link.style.transform = 'scale(0.95)';
            setTimeout(() => {
                link.style.transform = '';
            }, 150);
        });
    });
}

// ==============================================
// UTILIDADES
// ==============================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Función para mostrar notificaciones (debe estar definida en tu archivo principal)
function showNotification(message, type = 'info') {
    // Esta función debería estar definida en tu archivo principal
    // Por ahora, usamos console.log como fallback
    console.log(`${type.toUpperCase()}: ${message}`);
}

// ==============================================
// INICIALIZACIÓN
// ==============================================
document.addEventListener('DOMContentLoaded', function() {
    initFooter();
});

// Exportar funciones si se usa como módulo
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initFooter,
        initBackToTop,
        initFooterAnimations,
        initSocialLinks
    };
}
