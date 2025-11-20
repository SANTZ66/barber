// ===== DETALLE DE ORDEN - JAVASCRIPT =====

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Detalle de Orden - Inicializado');

    // Inicializar componentes
    initializeComponents();
    initializeAnimations();
    initializeInteractions();
    initializeTooltips();
});

// ===== INICIALIZACIÓN DE COMPONENTES =====
function initializeComponents() {
    // Inicializar modales
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        new bootstrap.Modal(modal);
    });

    // Inicializar dropdowns
    const dropdowns = document.querySelectorAll('.dropdown-toggle');
    dropdowns.forEach(dropdown => {
        new bootstrap.Dropdown(dropdown);
    });

    console.log('✅ Componentes inicializados');
}

// ===== ANIMACIONES =====
function initializeAnimations() {
    // Animación de entrada para las tarjetas
    const cards = document.querySelectorAll('.card-dark');

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, observerOptions);

    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        cardObserver.observe(card);
    });

    console.log('✅ Animaciones inicializadas');
}

// ===== INTERACCIONES =====
function initializeInteractions() {
    // Efecto hover mejorado para botones
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });

        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    // Efecto ripple para botones
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });
    });

    // Confirmación para acciones críticas
    const dangerButtons = document.querySelectorAll('.btn-outline-danger');
    dangerButtons.forEach(button => {
        if (!button.hasAttribute('data-bs-toggle')) {
            button.addEventListener('click', function(e) {
                if (!confirm('¿Estás seguro de realizar esta acción?')) {
                    e.preventDefault();
                }
            });
        }
    });

    // Auto-refresh de estado (cada 30 segundos)
    setInterval(checkOrderStatus, 30000);

    console.log('✅ Interacciones inicializadas');
}

// ===== TOOLTIPS =====
function initializeTooltips() {
    // Inicializar tooltips de Bootstrap
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Agregar tooltips automáticos a badges de estado
    const badges = document.querySelectorAll('.badge');
    badges.forEach(badge => {
        const estado = badge.textContent.trim();
        let tooltip = '';

        switch(estado) {
            case 'PENDIENTE':
                tooltip = 'La orden está pendiente de pago';
                break;
            case 'PAGADA':
                tooltip = 'El pago ha sido procesado exitosamente';
                break;
            case 'COMPLETADA':
                tooltip = 'La orden ha sido completada';
                break;
            case 'CANCELADA':
                tooltip = 'La orden fue cancelada';
                break;
            case 'CONFIRMADA':
                tooltip = 'La cita está confirmada';
                break;
            case 'APROBADO':
                tooltip = 'El pago fue aprobado';
                break;
            case 'RECHAZADO':
                tooltip = 'El pago fue rechazado';
                break;
            case 'REEMBOLSADO':
                tooltip = 'El pago fue reembolsado';
                break;
        }

        if (tooltip) {
            badge.setAttribute('data-bs-toggle', 'tooltip');
            badge.setAttribute('data-bs-placement', 'top');
            badge.setAttribute('title', tooltip);
            new bootstrap.Tooltip(badge);
        }
    });

    console.log('✅ Tooltips inicializados');
}

// ===== EFECTOS VISUALES =====
function createRippleEffect(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        left: ${x}px;
        top: ${y}px;
        background: rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;

    // Agregar keyframes si no existen
    if (!document.querySelector('#ripple-keyframes')) {
        const style = document.createElement('style');
        style.id = 'ripple-keyframes';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(2);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(ripple);

    setTimeout(() => {
        ripple.remove();
    }, 600);
}

// ===== FUNCIONES DE ESTADO =====
function checkOrderStatus() {
    // Obtener ID de la orden desde la URL o elemento
    const currentUrl = window.location.pathname;
    const orderIdMatch = currentUrl.match(/\/ordenes\/(\d+)/);

    if (orderIdMatch) {
        const orderId = orderIdMatch[1];

        fetch(`/api/ordenes/${orderId}/estado`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.estado) {
                    updateOrderStatus(data.estado);
                }
            })
            .catch(error => {
                console.log('ℹ️ No se pudo verificar el estado automáticamente');
            });
    }
}

function updateOrderStatus(newStatus) {
    const statusBadges = document.querySelectorAll('.badge');
    statusBadges.forEach(badge => {
        if (badge.textContent.trim() !== newStatus) {
            badge.textContent = newStatus;
            badge.className = 'badge badge-lg ' + getBadgeClass(newStatus);

            // Efecto de actualización
            badge.style.animation = 'pulse 0.5s ease';
            setTimeout(() => {
                badge.style.animation = '';
            }, 500);
        }
    });
}

function getBadgeClass(status) {
    const statusClasses = {
        'PENDIENTE': 'badge-warning',
        'PAGADA': 'badge-success',
        'COMPLETADA': 'badge-info',
        'CANCELADA': 'badge-danger',
        'CONFIRMADA': 'badge-success',
        'APROBADO': 'badge-success',
        'RECHAZADO': 'badge-danger',
        'REEMBOLSADO': 'badge-info'
    };

    return statusClasses[status] || 'badge-secondary';
}

// ===== UTILIDADES =====
function showNotification(message, type = 'info') {
    // Crear notificación toast
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    // Agregar al contenedor de toasts o crear uno
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1055';
        document.body.appendChild(toastContainer);
    }

    toastContainer.insertAdjacentHTML('beforeend', toastHtml);

    // Mostrar toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement);
    toast.show();

    // Limpiar después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    return new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(dateString));
}

// ===== MANEJO DE ERRORES GLOBAL =====
window.addEventListener('error', function(e) {
    console.error('❌ Error en detalle de orden:', e.error);
});

// ===== EVENTOS DE NAVEGACIÓN =====
window.addEventListener('beforeunload', function(e) {
    // Limpiar recursos si es necesario
    const tooltips = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltips.forEach(tooltip => {
        const tooltipInstance = bootstrap.Tooltip.getInstance(tooltip);
        if (tooltipInstance) {
            tooltipInstance.dispose();
        }
    });
});

// ===== EXPORTAR FUNCIONES PARA USO GLOBAL =====
window.BarberShopDetalle = {
    showNotification,
    formatCurrency,
    formatDate,
    checkOrderStatus
};

console.log('🎯 Detalle de Orden - JavaScript cargado completamente');
