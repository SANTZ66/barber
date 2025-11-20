document.addEventListener('DOMContentLoaded', function () {
    actualizarContadorCarrito();
    verificarServiciosEnCarrito();
    inicializarEventosCarrito();
});

// Función para actualizar el contador del carrito desde el backend
function actualizarContadorCarrito() {
    fetch('/carrito/api/cantidad')
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        return JSON.parse(text);
                    } catch (e) {
                        throw new Error(text);
                    }
                });
            }
            return response.json();
        })
        .then(cantidad => {
            if (typeof cantidad === 'object' && cantidad.error) {
                throw new Error(cantidad.error);
            }

            const contadores = document.querySelectorAll('.cart-count');
            contadores.forEach(contador => {
                contador.textContent = cantidad;

                // Mostrar u ocultar el contador según si hay ítems
                if (cantidad > 0) {
                    contador.classList.remove('d-none');
                    // Animación de actualización
                    contador.style.transform = 'scale(1.2)';
                    setTimeout(() => {
                        contador.style.transform = 'scale(1)';
                    }, 200);
                } else {
                    contador.classList.add('d-none');
                }
            });
        })
        .catch(error => {
            console.error('Error al actualizar el contador del carrito:', error);
        });
}

// Función para verificar si hay servicios en el carrito
function verificarServiciosEnCarrito() {
    // Verificar si hay botones de agregar al carrito en la página
    if (document.querySelectorAll('.btn-agregar-carrito').length === 0) {
        return; // No hay botones, no hacer nada
    }

    fetch('/carrito/api/items')
        .then(response => {
            if (!response.ok) {
                return response.text().then(text => {
                    try {
                        return JSON.parse(text);
                    } catch (e) {
                        throw new Error(text);
                    }
                });
            }
            return response.json();
        })
        .then(items => {
            if (typeof items === 'object' && items.error) {
                throw new Error(items.error);
            }

            // Obtener IDs de servicios en el carrito
            const serviciosEnCarrito = items.map(item => item.servicioId);

            // Actualizar botones de servicios
            document.querySelectorAll('.btn-agregar-carrito').forEach(boton => {
                const servicioId = boton.getAttribute('data-servicio-id');
                if (serviciosEnCarrito.includes(parseInt(servicioId))) {
                    boton.classList.remove('btn-primary');
                    boton.classList.add('btn-success');
                    boton.innerHTML = '<i class="fas fa-check"></i> En carrito';
                } else {
                    boton.classList.remove('btn-success');
                    boton.classList.add('btn-primary');
                    boton.innerHTML = '<i class="fas fa-cart-plus"></i> Agregar';
                }
            });
        })
        .catch(error => {
            console.error('Error al verificar servicios en carrito:', error);
        });
}

// Función para inicializar eventos específicos del carrito
function inicializarEventosCarrito() {
    // Confirmación para eliminar items
    const botonesEliminar = document.querySelectorAll('.btn-action, .btn-delete-mobile');
    botonesEliminar.forEach(boton => {
        boton.addEventListener('click', function(e) {
            if (!confirm('¿Estás seguro de que quieres eliminar este servicio del carrito?')) {
                e.preventDefault();
            } else {
                // Mostrar loading
                mostrarLoading();
            }
        });
    });

    // Confirmación para vaciar carrito
    const botonVaciar = document.querySelector('.vaciar-form button');
    if (botonVaciar) {
        botonVaciar.addEventListener('click', function(e) {
            if (!confirm('¿Estás seguro de que quieres vaciar completamente el carrito?')) {
                e.preventDefault();
            } else {
                // Mostrar loading
                mostrarLoading();
            }
        });
    }

    // Auto-cerrar alertas después de 5 segundos
    const alertas = document.querySelectorAll('.alert-modern');
    alertas.forEach(alerta => {
        setTimeout(() => {
            alerta.style.animation = 'fadeOut 0.5s ease-out forwards';
            setTimeout(() => {
                alerta.remove();
            }, 500);
        }, 5000);
    });

    // Animación de entrada para items del carrito
    const itemsCarrito = document.querySelectorAll('.carrito-item-row, .carrito-item-card');
    itemsCarrito.forEach((item, index) => {
        item.style.animationDelay = `${index * 0.1}s`;
    });
}

// Función para mostrar loading overlay
function mostrarLoading() {
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'loading-overlay';
    loadingOverlay.innerHTML = '<div class="loading-spinner"></div>';
    document.body.appendChild(loadingOverlay);
}

// Función para ocultar loading overlay
function ocultarLoading() {
    const loadingOverlay = document.querySelector('.loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.remove();
    }
}

// Función para animar la eliminación de items
function animarEliminacionItem(elemento) {
    elemento.style.animation = 'slideOutLeft 0.5s ease-out forwards';
    setTimeout(() => {
        elemento.remove();
        actualizarContadorCarrito();
    }, 500);
}

// Animación para slide out
const slideOutKeyframes = `
@keyframes slideOutLeft {
    from {
        opacity: 1;
        transform: translateX(0);
    }
    to {
        opacity: 0;
        transform: translateX(-100%);
    }
}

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

// Agregar keyframes al documento
const style = document.createElement('style');
style.textContent = slideOutKeyframes;
document.head.appendChild(style);

// Función para manejar errores de red
function manejarErrorRed(error) {
    console.error('Error de red:', error);

    // Mostrar mensaje de error al usuario
    const alertaError = document.createElement('div');
    alertaError.className = 'alert-modern alert-error';
    alertaError.innerHTML = `
        <div class="alert-content">
            <i class="fas fa-exclamation-circle"></i>
            <span>Error de conexión. Por favor, inténtalo de nuevo.</span>
            <button type="button" class="alert-close" onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    const mainContent = document.querySelector('.main-content');
    if (mainContent) {
        mainContent.insertBefore(alertaError, mainContent.firstChild);
    }
}

// Función para actualizar totales dinámicamente (si se implementa cantidad variable)
function actualizarTotales() {
    let total = 0;
    const subtotales = document.querySelectorAll('.subtotal, .subtotal-mobile');

    subtotales.forEach(subtotal => {
        const valor = parseFloat(subtotal.textContent.replace(/[$,]/g, ''));
        if (!isNaN(valor)) {
            total += valor;
        }
    });

    const elementosTotal = document.querySelectorAll('.total-amount');
    elementosTotal.forEach(elemento => {
        elemento.textContent = '$' + total.toLocaleString('es-CO');
    });
}

// Event listener para cuando la página se oculta (para limpiar recursos)
document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        ocultarLoading();
    }
});

// Prevenir envío de formularios múltiples
document.addEventListener('submit', function(e) {
    const botonSubmit = e.target.querySelector('button[type="submit"]');
    if (botonSubmit) {
        botonSubmit.disabled = true;
        setTimeout(() => {
            botonSubmit.disabled = false;
        }, 3000);
    }
});
