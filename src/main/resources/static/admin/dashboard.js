document.addEventListener('DOMContentLoaded', function() {
    inicializarDashboardAdmin();
    actualizarHora();
    configurarEventos();
    configurarContadores();
});

// Función principal de inicialización
function inicializarDashboardAdmin() {
    console.log('Panel de Administración inicializado');
    configurarAnimaciones();
    verificarEstadoSistema();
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
    // Efecto de clic en las tarjetas de gestión
    const tarjetasGestion = document.querySelectorAll('.management-card');
    tarjetasGestion.forEach(tarjeta => {
        tarjeta.addEventListener('click', function(e) {
            if (!e.target.closest('.btn-card')) {
                const enlace = this.querySelector('.btn-card');
                if (enlace) {
                    enlace.click();
                }
            }
        });
    });

    // Efecto de clic en las estadísticas
    const estadisticas = document.querySelectorAll('.stat-item');
    estadisticas.forEach(stat => {
        stat.addEventListener('click', function() {
            mostrarDetalleEstadistica(this);
        });
    });

    // Configurar tooltips para mejor UX
    configurarTooltips();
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

    const elementos = document.querySelectorAll('.stat-item, .management-card, .quick-access-item, .info-card');
    elementos.forEach(elemento => observer.observe(elemento));
}

// Función para configurar contadores animados
function configurarContadores() {
    const contadores = document.querySelectorAll('.stat-number');

    contadores.forEach(contador => {
        const valorFinal = parseInt(contador.textContent);
        contador.textContent = '0';

        let valorActual = 0;
        const incremento = Math.ceil(valorFinal / 50);
        const duracion = 2000; // 2 segundos
        const intervalo = duracion / 50;

        const timer = setInterval(() => {
            valorActual += incremento;
            if (valorActual >= valorFinal) {
                valorActual = valorFinal;
                clearInterval(timer);
            }
            contador.textContent = valorActual;
        }, intervalo);
    });
}

// Función para mostrar detalles de estadística
function mostrarDetalleEstadistica(elemento) {
    const titulo = elemento.querySelector('.stat-title').textContent;
    const valor = elemento.querySelector('.stat-number').textContent;

    // Crear modal simple o alert con más información
    const detalles = {
        'Total de Órdenes': 'Muestra el total de órdenes procesadas en el sistema desde el inicio.',
        'Barberos Activos': 'Número de barberos registrados y activos en el sistema.',
        'Clientes Registrados': 'Total de clientes que se han registrado en la plataforma.',
        'Órdenes de Hoy': 'Cantidad de órdenes programadas para el día de hoy.'
    };

    const detalle = detalles[titulo] || 'Información no disponible.';

    mostrarModalInfo(titulo, valor, detalle);
}

// Función para mostrar modal de información
function mostrarModalInfo(titulo, valor, descripcion) {
    // Crear modal dinámico
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>${titulo}</h3>
                <button class="modal-close" onclick="cerrarModal(this)">&times;</button>
            </div>
            <div class="modal-body">
                <div class="modal-stat-value">${valor}</div>
                <p>${descripcion}</p>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Agregar estilos del modal si no existen
    if (!document.getElementById('modal-styles')) {
        const styles = document.createElement('style');
        styles.id = 'modal-styles';
        styles.textContent = `
            .modal-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0, 0, 0, 0.8);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 1000;
                animation: fadeIn 0.3s ease;
            }
            
            .modal-content {
                background: var(--card-bg);
                border: 1px solid var(--primary-gold);
                border-radius: 15px;
                padding: 2rem;
                max-width: 400px;
                width: 90%;
                animation: scaleIn 0.3s ease;
            }
            
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                color: var(--primary-gold);
            }
            
            .modal-close {
                background: none;
                border: none;
                font-size: 1.5rem;
                color: var(--text-muted);
                cursor: pointer;
            }
            
            .modal-stat-value {
                font-size: 2rem;
                font-weight: bold;
                color: var(--primary-gold);
                text-align: center;
                margin-bottom: 1rem;
            }
            
            .modal-body p {
                color: var(--text-light);
                line-height: 1.6;
                margin: 0;
            }
            
            @keyframes fadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            
            @keyframes scaleIn {
                from { transform: scale(0.8); opacity: 0; }
                to { transform: scale(1); opacity: 1; }
            }
        `;
        document.head.appendChild(styles);
    }

    // Cerrar modal al hacer clic fuera
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            cerrarModal(modal.querySelector('.modal-close'));
        }
    });
}

// Función para cerrar modal
function cerrarModal(boton) {
    const modal = boton.closest('.modal-overlay');
    modal.style.animation = 'fadeOut 0.3s ease';
    setTimeout(() => {
        modal.remove();
    }, 300);

    // Agregar animación de salida si no existe
    if (!document.querySelector('style[data-fadeout]')) {
        const fadeOutStyle = document.createElement('style');
        fadeOutStyle.setAttribute('data-fadeout', 'true');
        fadeOutStyle.textContent = `
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(fadeOutStyle);
    }
}

// Función para configurar tooltips
function configurarTooltips() {
    const elementos = document.querySelectorAll('[data-tooltip]');
    elementos.forEach(elemento => {
        elemento.addEventListener('mouseenter', mostrarTooltip);
        elemento.addEventListener('mouseleave', ocultarTooltip);
    });
}

// Función para verificar estado del sistema
function verificarEstadoSistema() {
    // Simular verificación de estado del sistema
    const indicadores = document.querySelectorAll('.status-indicator');

    setTimeout(() => {
        indicadores.forEach((indicador, index) => {
            setTimeout(() => {
                indicador.classList.add('active');
            }, index * 500);
        });
    }, 1000);
}

// Funciones para acceso rápido
function actualizarDashboard() {
    // Mostrar indicador de carga
    const botonActualizar = event.target.closest('.quick-access-item');
    const iconoOriginal = botonActualizar.querySelector('i').className;

    botonActualizar.querySelector('i').className = 'fas fa-spinner fa-spin';
    botonActualizar.style.pointerEvents = 'none';

    setTimeout(() => {
        location.reload();
    }, 1500);
}

// Función para mostrar ayuda
function mostrarAyuda() {
    alert('Panel de Administración - BarberShop\n\nFuncionalidades:\n• Gestión completa de órdenes\n• Control de servicios\n• Administración de clientes\n• Reportes y estadísticas\n\nPara soporte técnico, contacte al desarrollador.');
}

// Función para manejar errores
window.addEventListener('error', function(e) {
    console.error('Error en el dashboard:', e.error);
});

// Función para optimizar rendimiento
function optimizarRendimiento() {
    // Lazy loading para elementos no críticos
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Cargar contenido adicional si es necesario
                entry.target.classList.add('loaded');
            }
        });
    });

    document.querySelectorAll('.lazy-load').forEach(el => {
        observer.observe(el);
    });
}

// Inicializar optimizaciones
optimizarRendimiento();
