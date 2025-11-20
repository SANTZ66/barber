document.addEventListener('DOMContentLoaded', function() {
    // Verificar si el usuario está autenticado
    const isAuthenticated = /*[[${#authorization.expression('isAuthenticated()')}]]*/ false;

    if (isAuthenticated) {
        // Solo ejecutar funciones del carrito si está autenticado
        verificarServiciosEnCarrito();
    }

    // Agregar animación a las tarjetas al hacer scroll
    const animateOnScroll = function() {
        const cards = document.querySelectorAll('.service-card');
        cards.forEach(card => {
            const cardPosition = card.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;

            if (cardPosition < screenPosition) {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }
        });
    };

    // Inicialmente ocultar las tarjetas
    document.querySelectorAll('.service-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    });

    // Ejecutar la animación al cargar y al hacer scroll
    window.addEventListener('scroll', animateOnScroll);
    animateOnScroll(); // Ejecutar al cargar para mostrar las tarjetas visibles inicialmente

    // Interceptar los formularios de agregar al carrito (solo para usuarios autenticados)
    document.querySelectorAll('.add-to-cart-form').forEach(form => {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            // Verificar si el botón está deshabilitado
            const submitButton = this.querySelector('button[type="submit"]');
            if (submitButton.disabled) {
                mostrarAlerta('Este servicio ya está en tu carrito', 'danger');
                return;
            }

            const formData = new FormData(this);
            const servicioId = formData.get('servicioId');

            fetch('/carrito/agregar', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            })
                .then(response => {
                    if (!response.ok) {
                        // Si hay error de autenticación, redirigir al login
                        if (response.status === 401 || response.status === 403) {
                            window.location.href = '/login';
                            return;
                        }
                        return response.text().then(text => {
                            throw new Error(text || 'Error al agregar al carrito');
                        });
                    }
                    return response.text();
                })
                .then(message => {
                    // Mostrar mensaje de éxito
                    mostrarAlerta('¡Servicio agregado al carrito con éxito!', 'success');

                    // Actualizar contador del carrito
                    actualizarContadorCarrito();

                    // Deshabilitar el botón para este servicio
                    deshabilitarBotonServicio(servicioId);
                })
                .catch(error => {
                    console.error('Error:', error);
                    mostrarAlerta(error.message || 'Ya tienes este servicio en el carrito. Solo puedes agregar un servicio de cada tipo.', 'danger');
                });
        });
    });
});

// Función para deshabilitar el botón de un servicio ya agregado
function deshabilitarBotonServicio(servicioId) {
    const button = document.querySelector(`.servicio-btn[data-servicio-id="${servicioId}"]`);
    if (button) {
        button.disabled = true;
        button.classList.remove('btn-add');
        button.classList.add('btn-added');
        button.innerHTML = '<i class="bi bi-check-circle me-1"></i> En el carrito';
    }
}

// Función para verificar qué servicios ya están en el carrito
function verificarServiciosEnCarrito() {
    fetch('/carrito/api/items')
    .then(response => {
        if (!response.ok) {
            if (response.status === 401 || response.status === 403) {
                // Usuario no autenticado, no hacer nada
                return;
            }
            throw new Error('Error al verificar carrito');
        }
        return response.json();
    })
        .then(items => {
            if (items) {
                // Para cada item en el carrito, deshabilitar su botón
                items.forEach(item => {
                    if (item.servicio && item.servicio.id) {
                        deshabilitarBotonServicio(item.servicio.id);
                    }
                });
            }
        })
        .catch(error => console.error('Error al verificar servicios en carrito:', error));
}

