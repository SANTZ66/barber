document.addEventListener('DOMContentLoaded', function() {
    inicializarListaBarberos();
    configurarEventos();
    configurarAnimaciones();
    configurarTooltips();
});

// Función principal de inicialización
function inicializarListaBarberos() {
    console.log('Lista de Barberos inicializada');
    verificarEstadoTabla();
    configurarContadorAnimado();
    configurarFiltros();
}

// Función para configurar eventos
function configurarEventos() {
    // Confirmación antes de enviar formularios de activar/desactivar
    const formsActivacion = document.querySelectorAll('form[action*="activar-barbero"], form[action*="desactivar-barbero"]');
    formsActivacion.forEach(form => {
        form.addEventListener('submit', function(e) {
            const boton = this.querySelector('button[type="submit"]');
            if (boton) {
                boton.disabled = true;
                boton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';

                // Re-habilitar después de 3 segundos por seguridad
                setTimeout(() => {
                    boton.disabled = false;
                    boton.innerHTML = boton.innerHTML.replace('Procesando...', boton.textContent.includes('Activar') ? 'Activar' : 'Desactivar');
                }, 3000);
            }
        });
    });

    // Efecto hover en filas de tabla
    const filasTabla = document.querySelectorAll('.table-row');
    filasTabla.forEach(fila => {
        fila.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(5px)';
            this.style.background = 'rgba(212, 175, 55, 0.05)';
        });

        fila.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
            this.style.background = 'transparent';
        });
    });

    // Búsqueda en tiempo real (si se implementa)
    configurarBusqueda();

    // Auto-cerrar alertas
    configurarAutoCerrarAlertas();
}

// Función para configurar animaciones
function configurarAnimaciones() {
    // Observer para animaciones al hacer scroll
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';

                // Animar elementos hijos con delay
                const elementos = entry.target.querySelectorAll('.table-row');
                elementos.forEach((elemento, index) => {
                    setTimeout(() => {
                        elemento.style.opacity = '1';
                        elemento.style.transform = 'translateY(0)';
                    }, index * 100);
                });
            }
        });
    }, { threshold: 0.1 });

    // Observar elementos principales
    const elementosAnimados = document.querySelectorAll('.barberos-card, .page-header, .alert-custom');
    elementosAnimados.forEach(elemento => observer.observe(elemento));

    // Animación inicial de filas de tabla
    const filas = document.querySelectorAll('.table-row');
    filas.forEach(fila => {
        fila.style.opacity = '0';
        fila.style.transform = 'translateY(20px)';
        fila.style.transition = 'all 0.5s ease';
    });
}

// Función para configurar contador animado
function configurarContadorAnimado() {
    const contador = document.querySelector('.stat-number');
    if (contador) {
        const valorFinal = parseInt(contador.textContent);
        contador.textContent = '0';

        let valorActual = 0;
        const incremento = Math.ceil(valorFinal / 30);
        const duracion = 1500;
        const intervalo = duracion / 30;

        const timer = setInterval(() => {
            valorActual += incremento;
            if (valorActual >= valorFinal) {
                valorActual = valorFinal;
                clearInterval(timer);
            }
            contador.textContent = valorActual;
        }, intervalo);
    }
}

// Función para configurar tooltips
function configurarTooltips() {
    const elementosTooltip = document.querySelectorAll('[data-tooltip]');

    elementosTooltip.forEach(elemento => {
        elemento.addEventListener('mouseenter', function(e) {
            mostrarTooltip(e, this.getAttribute('data-tooltip'));
        });

        elemento.addEventListener('mouseleave', function() {
            ocultarTooltip();
        });
    });
}

// Función para mostrar tooltip
function mostrarTooltip(evento, texto) {
    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.textContent = texto;

    tooltip.style.cssText = `
        position: absolute;
        background: var(--dark-bg);
        color: var(--text-light);
        padding: 0.5rem 1rem;
        border-radius: 6px;
        font-size: 0.8rem;
        white-space: nowrap;
        z-index: 1000;
        border: 1px solid var(--primary-gold);
        box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.3s ease;
    `;

    document.body.appendChild(tooltip);

    // Posicionar tooltip
    const rect = evento.target.getBoundingClientRect();
    tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
    tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';

    // Mostrar con animación
    setTimeout(() => {
        tooltip.style.opacity = '1';
    }, 10);
}

// Función para ocultar tooltip
function ocultarTooltip() {
    const tooltip = document.querySelector('.custom-tooltip');
    if (tooltip) {
        tooltip.style.opacity = '0';
        setTimeout(() => {
            tooltip.remove();
        }, 300);
    }
}

// Función para verificar estado de la tabla
function verificarEstadoTabla() {
    const tabla = document.querySelector('.barberos-table');
    const estadoVacio = document.querySelector('.empty-state');

    if (tabla) {
        const filas = tabla.querySelectorAll('tbody tr');
        console.log(`Tabla cargada con ${filas.length} barberos`);

        // Agregar números de fila
        filas.forEach((fila, index) => {
            fila.setAttribute('data-row', index + 1);
        });
    } else if (estadoVacio) {
        console.log('Estado vacío mostrado');
        // Animar estado vacío
        estadoVacio.style.opacity = '0';
        estadoVacio.style.transform = 'translateY(20px)';

        setTimeout(() => {
            estadoVacio.style.transition = 'all 0.5s ease';
            estadoVacio.style.opacity = '1';
            estadoVacio.style.transform = 'translateY(0)';
        }, 100);
    }
}

// Función para configurar búsqueda (preparada para implementación futura)
function configurarBusqueda() {
    // Crear campo de búsqueda dinámico si no existe
    const tabla = document.querySelector('.barberos-table');
    if (tabla && !document.querySelector('.search-input')) {
        const searchContainer = document.createElement('div');
        searchContainer.className = 'search-container';
        searchContainer.innerHTML = `
            <div class="search-box">
                <i class="fas fa-search"></i>
                <input type="text" class="search-input" placeholder="Buscar barbero...">
                <button class="search-clear" style="display: none;">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Insertar antes de la tabla
        tabla.parentNode.insertBefore(searchContainer, tabla);

        // Configurar funcionalidad de búsqueda
        const searchInput = searchContainer.querySelector('.search-input');
        const clearButton = searchContainer.querySelector('.search-clear');

        searchInput.addEventListener('input', function() {
            const termino = this.value.toLowerCase();
            filtrarBarberos(termino);

            clearButton.style.display = termino ? 'block' : 'none';
        });

        clearButton.addEventListener('click', function() {
            searchInput.value = '';
            filtrarBarberos('');
            this.style.display = 'none';
            searchInput.focus();
        });

        // Agregar estilos para la búsqueda
        agregarEstilosBusqueda();
    }
}

// Función para filtrar barberos
function filtrarBarberos(termino) {
    const filas = document.querySelectorAll('.table-row');
    let visibles = 0;

    filas.forEach(fila => {
        const nombre = fila.querySelector('.user-name').textContent.toLowerCase();
        const email = fila.querySelector('.table-email').textContent.toLowerCase();

        const coincide = nombre.includes(termino) || email.includes(termino);

        if (coincide) {
            fila.style.display = '';
            visibles++;
        } else {
            fila.style.display = 'none';
        }
    });

    // Mostrar mensaje si no hay resultados
    mostrarMensajeBusqueda(visibles, termino);
}

// Función para mostrar mensaje de búsqueda
function mostrarMensajeBusqueda(cantidad, termino) {
    let mensaje = document.querySelector('.search-message');

    if (cantidad === 0 && termino) {
        if (!mensaje) {
            mensaje = document.createElement('div');
            mensaje.className = 'search-message';
            document.querySelector('.table-container').appendChild(mensaje);
        }

        mensaje.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h4>No se encontraron resultados</h4>
                <p>No hay barberos que coincidan con "${termino}"</p>
            </div>
        `;
        mensaje.style.display = 'block';
    } else {
        if (mensaje) {
            mensaje.style.display = 'none';
        }
    }
}

// Función para agregar estilos de búsqueda
function agregarEstilosBusqueda() {
    if (!document.getElementById('search-styles')) {
        const styles = document.createElement('style');
        styles.id = 'search-styles';
        styles.textContent = `
            .search-container {
                padding: 0 2rem 1rem;
            }
            
            .search-box {
                position: relative;
                max-width: 400px;
                margin: 0 auto;
            }
            
            .search-input {
                width: 100%;
                padding: 1rem 1rem 1rem 3rem;
                background: var(--card-bg);
                border: 1px solid rgba(212, 175, 55, 0.2);
                border-radius: 12px;
                color: var(--text-light);
                font-size: 1rem;
                transition: all 0.3s ease;
            }
            
            .search-input:focus {
                outline: none;
                border-color: var(--primary-gold);
                box-shadow: 0 0 0 3px rgba(212, 175, 55, 0.1);
            }
            
            .search-box i {
                position: absolute;
                left: 1rem;
                top: 50%;
                transform: translateY(-50%);
                color: var(--text-muted);
                pointer-events: none;
            }
            
            .search-clear {
                position: absolute;
                right: 1rem;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: var(--text-muted);
                cursor: pointer;
                padding: 0.25rem;
                border-radius: 4px;
                transition: all 0.3s ease;
            }
            
            .search-clear:hover {
                color: var(--primary-gold);
                background: rgba(212, 175, 55, 0.1);
            }
            
            .search-message {
                text-align: center;
                padding: 3rem;
                color: var(--text-muted);
            }
            
            .no-results i {
                font-size: 3rem;
                margin-bottom: 1rem;
                color: var(--primary-gold);
            }
            
            .no-results h4 {
                color: var(--text-light);
                margin-bottom: 0.5rem;
            }
        `;
        document.head.appendChild(styles);
    }
}

// Función para configurar auto-cerrar alertas
function configurarAutoCerrarAlertas() {
    const alertas = document.querySelectorAll('.alert-custom');
    alertas.forEach(alerta => {
        // Auto-cerrar después de 5 segundos
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.style.opacity = '0';
                alerta.style.transform = 'translateY(-20px)';
                setTimeout(() => {
                    alerta.remove();
                }, 300);
            }
        }, 5000);
    });
}

// Función para configurar filtros adicionales
function configurarFiltros() {
    // Preparado para filtros por estado, etc.
    const estadoBadges = document.querySelectorAll('.status-badge');
    estadoBadges.forEach(badge => {
        badge.addEventListener('click', function() {
            const estado = this.classList.contains('status-active') ? 'activo' : 'inactivo';
            filtrarPorEstado(estado);
        });
    });
}

// Función para filtrar por estado
function filtrarPorEstado(estado) {
    const filas = document.querySelectorAll('.table-row');

    filas.forEach(fila => {
        const badge = fila.querySelector('.status-badge');
        const esActivo = badge.classList.contains('status-active');

        if ((estado === 'activo' && esActivo) || (estado === 'inactivo' && !esActivo)) {
            fila.style.display = '';
        } else {
            fila.style.display = 'none';
        }
    });
}

// Función para manejar errores
window.addEventListener('error', function(e) {
    console.error('Error en lista de barberos:', e.error);
});

// Función para optimizar rendimiento
function optimizarRendimiento() {
    // Lazy loading para elementos no críticos
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('loaded');
            }
        });
    });

    document.querySelectorAll('.lazy-load').forEach(el => {
        observer.observe(el);
    });
}

// Función para exportar datos (preparada para implementación futura)
function exportarDatos() {
    console.log('Función de exportación preparada');
    // Implementar exportación a CSV/Excel
}

// Función para imprimir lista
function imprimirLista() {
    window.print();
}

// Inicializar optimizaciones
optimizarRendimiento();

// Funciones globales para uso en HTML
window.listaBarberosUtils = {
    filtrarBarberos,
    exportarDatos,
    imprimirLista,
    mostrarTooltip,
    ocultarTooltip
};
