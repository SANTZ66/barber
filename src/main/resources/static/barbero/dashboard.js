document.addEventListener('DOMContentLoaded', function() {
    inicializarDashboard();
    actualizarHora();
    configurarEventos();
});

// Función principal de inicialización
function inicializarDashboard() {
    console.log('Dashboard de Barbero inicializado');
    configurarAnimaciones();
}

// Función para actualizar la hora en tiempo real
function actualizarHora() {
    const elementoHora = document.getElementById('horaActual');

    if (elementoHora) {
        function mostrarHora() {
            const ahora = new Date();
            const hora = ahora.toLocaleTimeString('es-CO', {
                hour: '2-digit',
                minute: '2-digit'
            });
            elementoHora.textContent = hora;
        }

        mostrarHora();
        setInterval(mostrarHora, 1000);
    }
}

// Función para configurar eventos
function configurarEventos() {
    // Efecto de clic en las tarjetas
    const tarjetasDashboard = document.querySelectorAll('.dashboard-card');
    tarjetasDashboard.forEach(tarjeta => {
        tarjeta.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-card')) {
                const enlace = this.querySelector('.btn-card');
                if (enlace) {
                    enlace.click();
                }
            }
        });
    });
}

// Función para configurar animaciones
function configurarAnimaciones() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, { threshold: 0.1 });

    const elementos = document.querySelectorAll('.dashboard-card, .quick-access-item, .info-card');
    elementos.forEach(elemento => observer.observe(elemento));
}

// Funciones para acceso rápido
function mostrarAyuda() {
    alert('Para obtener ayuda, contacta al administrador del sistema.');
}

function actualizarDashboard() {
    location.reload();
}
