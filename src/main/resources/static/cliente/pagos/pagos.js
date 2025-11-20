document.addEventListener('DOMContentLoaded', function() {
    // Elementos del DOM
    const metodoPagoTransferencia = document.getElementById('metodoPagoTransferencia');
    const metodoPagoEfectivo = document.getElementById('metodoPagoEfectivo');
    const transferenciaDetails = document.getElementById('transferenciaDetails');
    const efectivoDetails = document.getElementById('efectivoDetails');

    // Efectos de sonido (opcional)
    const playClickSound = () => {
        // Puedes agregar un sonido de click aquí si lo deseas
        console.log('🔊 Click sound');
    };

    // Función para actualizar la visualización de los métodos de pago
    function updatePaymentMethod() {
        // Ocultar todos los detalles con animación
        transferenciaDetails.classList.add('d-none');
        efectivoDetails.classList.add('d-none');

        // Pequeño delay para la animación
        setTimeout(() => {
            // Mostrar el seleccionado
            if (metodoPagoTransferencia.classList.contains('selected')) {
                transferenciaDetails.classList.remove('d-none');
                // Agregar animación de entrada
                transferenciaDetails.style.animation = 'fadeInScale 0.5s ease-out';
            } else if (metodoPagoEfectivo.classList.contains('selected')) {
                efectivoDetails.classList.remove('d-none');
                // Agregar animación de entrada
                efectivoDetails.style.animation = 'fadeInScale 0.5s ease-out';
            }
        }, 100);
    }

    // Función para deseleccionar todos los métodos
    function deselectAllMethods() {
        metodoPagoTransferencia.classList.remove('selected');
        metodoPagoEfectivo.classList.remove('selected');
    }

    // Función para agregar efecto de ripple
    function createRipple(event, element) {
        const circle = document.createElement('span');
        const diameter = Math.max(element.clientWidth, element.clientHeight);
        const radius = diameter / 2;

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - element.offsetLeft - radius}px`;
        circle.style.top = `${event.clientY - element.offsetTop - radius}px`;
        circle.classList.add('ripple');

        const rippleStyle = document.createElement('style');
        rippleStyle.textContent = `
            .ripple {
                position: absolute;
                border-radius: 50%;
                transform: scale(0);
                animation: ripple 0.6s linear;
                background-color: rgba(212, 175, 55, 0.3);
                pointer-events: none;
            }
            @keyframes ripple {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;

        if (!document.querySelector('style[data-ripple]')) {
            rippleStyle.setAttribute('data-ripple', 'true');
            document.head.appendChild(rippleStyle);
        }

        const rippleElement = element.querySelector('.ripple');
        if (rippleElement) {
            rippleElement.remove();
        }

        element.appendChild(circle);

        // Remover el elemento después de la animación
        setTimeout(() => {
            circle.remove();
        }, 600);
    }

    // Evento para seleccionar método de pago por transferencia
    metodoPagoTransferencia.addEventListener('click', function(event) {
        playClickSound();
        createRipple(event, this);

        deselectAllMethods();
        metodoPagoTransferencia.classList.add('selected');
        updatePaymentMethod();

        // Agregar efecto de vibración en móviles
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    });

    // Evento para seleccionar método de pago en efectivo
    metodoPagoEfectivo.addEventListener('click', function(event) {
        playClickSound();
        createRipple(event, this);

        deselectAllMethods();
        metodoPagoEfectivo.classList.add('selected');
        updatePaymentMethod();

        // Agregar efecto de vibración en móviles
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    });

    // Inicializar - seleccionar transferencia por defecto
    deselectAllMethods();
    metodoPagoTransferencia.classList.add('selected');
    updatePaymentMethod();

    // Agregar animaciones de entrada a las tarjetas
    const cards = document.querySelectorAll('.card');
    cards.forEach((card, index) => {
        card.style.animation = `cardSlideIn 0.6s ease-out ${index * 0.1}s both`;
    });

    // Agregar efecto de hover mejorado a los botones
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-2px)';
        });

        button.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });

        button.addEventListener('mousedown', function() {
            this.style.transform = 'translateY(0) scale(0.98)';
        });

        button.addEventListener('mouseup', function() {
            this.style.transform = 'translateY(-2px) scale(1)';
        });
    });

    // Agregar animación a las alertas
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        alert.style.animation = 'slideInDown 0.5s ease-out';

        // Auto-hide después de 5 segundos
        setTimeout(() => {
            if (alert && alert.parentNode) {
                alert.style.animation = 'fadeOut 0.5s ease-out';
                setTimeout(() => {
                    if (alert.parentNode) {
                        alert.remove();
                    }
                }, 500);
            }
        }, 5000);
    });

    // Agregar efecto de typing al número de orden
    const orderNumbers = document.querySelectorAll('[th\\:text*="numeroOrden"]');
    orderNumbers.forEach(orderNumber => {
        const text = orderNumber.textContent;
        orderNumber.textContent = '';

        let i = 0;
        const typeWriter = () => {
            if (i < text.length) {
                orderNumber.textContent += text.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            }
        };

        setTimeout(typeWriter, 1000);
    });

    // Agregar efecto de contador al total
    const totalElements = document.querySelectorAll('.fw-bold[th\\:text*="total"]');
    totalElements.forEach(totalElement => {
        const finalValue = totalElement.textContent.replace(/[^\d]/g, '');
        if (finalValue) {
            const duration = 2000; // 2 segundos
            const increment = finalValue / (duration / 16); // 60 FPS
            let current = 0;

            const counter = setInterval(() => {
                current += increment;
                if (current >= finalValue) {
                    current = finalValue;
                    clearInterval(counter);
                }
                totalElement.textContent = '$' + Math.floor(current).toLocaleString();
            }, 16);
        }
    });

    // Agregar confirmación antes de enviar el formulario
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('submit', function(event) {
            const metodoPago = this.querySelector('input[name="metodoPago"]').value;
            const mensaje = metodoPago === 'TRANSFERENCIA'
                ? '¿Confirmas que realizarás la transferencia bancaria?'
                : '¿Confirmas tu reserva para pago en efectivo?';

            if (!confirm(mensaje)) {
                event.preventDefault();
                return false;
            }

            // Agregar loading state al botón
            const submitButton = this.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.innerHTML = '<i class="bi bi-hourglass-split me-2"></i> Procesando...';
                submitButton.disabled = true;
            }
        });
    });

    console.log('🎯 Página de pagos inicializada correctamente');
});

// Agregar estilo para fadeOut
const fadeOutStyle = document.createElement('style');
fadeOutStyle.textContent = `
    @keyframes fadeOut {
        from {
            opacity: 1;
            transform: translateY(0);
        }
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
`;
document.head.appendChild(fadeOutStyle);
