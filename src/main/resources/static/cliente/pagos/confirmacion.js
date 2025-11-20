// ===== CONFIRMACIÓN DE PAGO - JAVASCRIPT =====

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Confirmación de Pago - Inicializado');

    // Inicializar la página de confirmación
    initializeConfirmation();
});

// ===== INICIALIZACIÓN PRINCIPAL =====
function initializeConfirmation() {
    // Inicializar efectos visuales
    initializeVisualEffects();

    // Configurar eventos
    setupEventListeners();

    // Mostrar notificación de bienvenida
    setTimeout(() => {
        showSuccessNotification('¡Tu pago ha sido procesado exitosamente!');
    }, 1000);

    // Animar elementos
    animateElements();

    console.log('✅ Confirmación inicializada correctamente');
}

// ===== EFECTOS VISUALES =====
function initializeVisualEffects() {
    // Efecto de partículas adicionales
    createFloatingParticles();

    // Efecto de brillo en elementos dorados
    addShineEffect();

    // Animación de números (contador)
    animateNumbers();
}

function createFloatingParticles() {
    const container = document.querySelector('.confirmation-container');

    // Crear partículas flotantes de fondo
    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'floating-particle';
        particle.style.cssText = `
            position: fixed;
            width: 4px;
            height: 4px;
            background: rgba(212, 175, 55, 0.3);
            border-radius: 50%;
            pointer-events: none;
            z-index: -1;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${3 + Math.random() * 4}s ease-in-out infinite;
            animation-delay: ${Math.random() * 2}s;
        `;

        document.body.appendChild(particle);
    }

    // Agregar CSS para la animación de flotación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% {
                transform: translateY(0px) rotate(0deg);
                opacity: 0.3;
            }
            50% {
                transform: translateY(-20px) rotate(180deg);
                opacity: 0.8;
            }
        }
    `;
    document.head.appendChild(style);
}

function addShineEffect() {
    const shinyElements = document.querySelectorAll('.order-number, .total-amount, .btn-gold');

    shinyElements.forEach(element => {
        element.addEventListener('mouseenter', function() {
            this.style.animation = 'shine 0.6s ease-in-out';
        });

        element.addEventListener('animationend', function() {
            this.style.animation = '';
        });
    });
}

function animateNumbers() {
    const numberElements = document.querySelectorAll('.total-amount, .price-amount');

    numberElements.forEach(element => {
        const finalValue = element.textContent;
        const numericValue = parseInt(finalValue.replace(/[^\d]/g, ''));

        if (numericValue > 0) {
            animateValue(element, 0, numericValue, 1500, finalValue);
        }
    });
}

function animateValue(element, start, end, duration, finalText) {
    const startTime = performance.now();
    const originalText = finalText;

    function updateValue(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Usar easing para suavizar la animación
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.floor(start + (end - start) * easeOut);

        // Formatear el número
        const formattedValue = '$' + currentValue.toLocaleString('es-CO');
        element.textContent = formattedValue;

        if (progress < 1) {
            requestAnimationFrame(updateValue);
        } else {
            element.textContent = originalText;
        }
    }

    requestAnimationFrame(updateValue);
}

// ===== EVENTOS =====
function setupEventListeners() {
    // Botón de copiar número de orden
    const copyButton = document.querySelector('.copy-order-btn');
    if (copyButton) {
        copyButton.addEventListener('click', copyOrderNumber);
    }

    // Efectos hover en tarjetas de detalles
    const detailItems = document.querySelectorAll('.detail-item');
    detailItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(10px) scale(1.02)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0) scale(1)';
        });
    });

    // Efectos en filas de servicios
    const serviceRows = document.querySelectorAll('.service-row');
    serviceRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.background = 'rgba(212, 175, 55, 0.1)';
            this.style.transform = 'scale(1.01)';
        });

        row.addEventListener('mouseleave', function() {
            this.style.background = '';
            this.style.transform = 'scale(1)';
        });
    });

    // Eventos de botones con efectos especiales
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', function(e) {
            createRippleEffect(e, this);
        });
    });

    // Evento para imprimir
    const printButton = document.querySelector('[onclick="window.print()"]');
    if (printButton) {
        printButton.addEventListener('click', function(e) {
            e.preventDefault();
            printConfirmation();
        });
    }
}

// ===== FUNCIONES DE INTERACCIÓN =====
function copyOrderNumber() {
    const orderNumber = document.querySelector('.order-number').textContent;
    const copyButton = document.querySelector('.copy-order-btn');

    // Usar la API moderna de clipboard si está disponible
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(orderNumber).then(() => {
            showCopySuccess(copyButton);
        }).catch(() => {
            fallbackCopyTextToClipboard(orderNumber, copyButton);
        });
    } else {
        fallbackCopyTextToClipboard(orderNumber, copyButton);
    }
}

function fallbackCopyTextToClipboard(text, button) {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
        document.execCommand('copy');
        showCopySuccess(button);
    } catch (err) {
        console.error('Error al copiar:', err);
        showCopyError(button);
    }

    document.body.removeChild(textArea);
}

function showCopySuccess(button) {
    const originalIcon = button.innerHTML;
    button.innerHTML = '<i class="bi bi-check"></i>';
    button.style.background = 'var(--success-color)';
    button.style.color = 'white';

    showSuccessNotification('¡Número de orden copiado al portapapeles!');

    setTimeout(() => {
        button.innerHTML = originalIcon;
        button.style.background = '';
        button.style.color = '';
    }, 2000);
}

function showCopyError(button) {
    const originalIcon = button.innerHTML;
    button.innerHTML = '<i class="bi bi-x"></i>';
    button.style.background = 'var(--danger-color)';
    button.style.color = 'white';

    showErrorNotification('Error al copiar el número de orden');

    setTimeout(() => {
        button.innerHTML = originalIcon;
        button.style.background = '';
        button.style.color = '';
    }, 2000);
}

function createRippleEffect(event, element) {
    const circle = document.createElement('span');
    const diameter = Math.max(element.clientWidth, element.clientHeight);
    const radius = diameter / 2;

    const rect = element.getBoundingClientRect();
    circle.style.width = circle.style.height = `${diameter}px`;
    circle.style.left = `${event.clientX - rect.left - radius}px`;
    circle.style.top = `${event.clientY - rect.top - radius}px`;
    circle.classList.add('ripple');

    // Agregar estilos CSS para el efecto ripple
    circle.style.cssText += `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.3);
        transform: scale(0);
        animation: ripple 0.6s linear;
        pointer-events: none;
    `;

    const ripple = element.querySelector('.ripple');
    if (ripple) {
        ripple.remove();
    }

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(circle);

    // Agregar animación CSS si no existe
    if (!document.querySelector('#ripple-animation')) {
        const style = document.createElement('style');
        style.id = 'ripple-animation';
        style.textContent = `
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        circle.remove();
    }, 600);
}

function printConfirmation() {
    // Preparar la página para impresión
    const printButton = document.querySelector('[onclick="window.print()"]');
    const originalText = printButton.innerHTML;

    printButton.innerHTML = '<i class="bi bi-printer me-2"></i>Preparando...';
    printButton.disabled = true;

    // Ocultar elementos no necesarios para impresión
    const elementsToHide = document.querySelectorAll('.celebration-particles, .floating-particle');
    elementsToHide.forEach(el => el.style.display = 'none');

    setTimeout(() => {
        window.print();

        // Restaurar elementos después de imprimir
        setTimeout(() => {
            elementsToHide.forEach(el => el.style.display = '');
            printButton.innerHTML = originalText;
            printButton.disabled = false;
            showSuccessNotification('¡Documento preparado para impresión!');
        }, 1000);
    }, 500);
}

// ===== ANIMACIONES =====
function animateElements() {
    // Animar entrada de elementos con retraso escalonado
    const animatedElements = document.querySelectorAll('.detail-item, .service-row');

    animatedElements.forEach((element, index) => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';

        setTimeout(() => {
            element.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }, 200 * index);
    });

    // Animar botones
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach((button, index) => {
        button.style.opacity = '0';
        button.style.transform = 'scale(0.8)';

        setTimeout(() => {
            button.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            button.style.opacity = '1';
            button.style.transform = 'scale(1)';
        }, 1000 + (100 * index));
    });
}

// ===== NOTIFICACIONES =====
function showSuccessNotification(message) {
    showNotification(message, 'success');
}

function showErrorNotification(message) {
    showNotification(message, 'danger');
}

function showNotification(message, type = 'info') {
    // Crear notificación toast
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : 'info'} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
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
        toastContainer.style.marginTop = '20px';
        document.body.appendChild(toastContainer);
    }

    toastContainer.insertAdjacentHTML('beforeend', toastHtml);

    // Mostrar toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 4000
    });
    toast.show();

    // Limpiar después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// ===== UTILIDADES =====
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
        month: 'long',
        day: 'numeric',
        weekday: 'long'
    }).format(new Date(dateString));
}

// ===== EFECTOS ESPECIALES =====
function addConfetti() {
    // Crear efecto de confeti
    const colors = ['#d4af37', '#28a745', '#17a2b8', '#ffc107'];
    const confettiCount = 50;

    for (let i = 0; i < confettiCount; i++) {
        const confetti = document.createElement('div');
        confetti.style.cssText = `
            position: fixed;
            width: 10px;
            height: 10px;
            background: ${colors[Math.floor(Math.random() * colors.length)]};
            left: ${Math.random() * 100}%;
            top: -10px;
            z-index: 1000;
            pointer-events: none;
            animation: confettiFall ${2 + Math.random() * 3}s linear forwards;
        `;

        document.body.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }

    // Agregar CSS para animación de confeti
    if (!document.querySelector('#confetti-animation')) {
        const style = document.createElement('style');
        style.id = 'confetti-animation';
        style.textContent = `
            @keyframes confettiFall {
                to {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== EVENTOS GLOBALES =====
window.addEventListener('beforeunload', function() {
    // Limpiar partículas flotantes
    const particles = document.querySelectorAll('.floating-particle');
    particles.forEach(particle => particle.remove());
});

// Agregar confeti cuando la página esté completamente cargada
window.addEventListener('load', function() {
    setTimeout(() => {
        addConfetti();
    }, 1500);
});

// ===== EXPORTAR FUNCIONES PARA USO GLOBAL =====
window.ConfirmacionPago = {
    copyOrderNumber,
    showNotification,
    formatCurrency,
    formatDate,
    addConfetti
};

console.log('🎯 Confirmación de Pago - JavaScript cargado completamente');
