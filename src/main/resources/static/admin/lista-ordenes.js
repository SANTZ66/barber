document.addEventListener('DOMContentLoaded', function() {
    inicializarGestionOrdenes();
    configurarFiltros();
    configurarVistas();
    actualizarContadores();
    configurarEventos();
});

// Función principal de inicialización
function inicializarGestionOrdenes() {
    console.log('Gestión de órdenes inicializada');
    aplicarAnimaciones();
    configurarTooltips();
}

// Función para configurar filtros
function configurarFiltros() {
    // Configurar filtros de estado
    const filtrosEstado = document.querySelectorAll('.btn-status-filter');
    filtrosEstado.forEach(filtro => {
        filtro.addEventListener('click', function(e) {
            e.preventDefault();
            aplicarFiltroEstado(this);
        });
    });

    // Configurar filtro de búsqueda en tiempo real
    const inputBusqueda = document.querySelector('.search-input');
    if (inputBusqueda) {
        inputBusqueda.addEventListener('input', function() {
            filtrarPorBusqueda(this.value);
        });
    }
}

// Función para aplicar filtro por estado
function aplicarFiltroEstado(filtroSeleccionado) {
    const estado = filtroSeleccionado.dataset.status;
    const todasLasFilas = document.querySelectorAll('.orden-row');
    const todasLasTarjetas = document.querySelectorAll('.orden-card-admin');

    // Actualizar botones activos
    document.querySelectorAll('.btn-status-filter').forEach(btn => {
        btn.classList.remove('active');
    });
    filtroSeleccionado.classList.add('active');

    // Filtrar tabla
    let visibles = 0;
    todasLasFilas.forEach(fila => {
        const estadoFila = fila.dataset.estado;
        if (estado === 'TODOS' || estadoFila === estado) {
            fila.style.display = '';
            visibles++;
        } else {
            fila.style.display = 'none';
        }
    });

    // Filtrar tarjetas
    todasLasTarjetas.forEach(tarjeta => {
        const estadoTarjeta = tarjeta.dataset.estado;
        if (estado === 'TODOS' || estadoTarjeta === estado) {
            tarjeta.closest('.col-lg-6').style.display = '';
        } else {
            tarjeta.closest('.col-lg-6').style.display = 'none';
        }
    });

    // Actualizar contador
    actualizarContadorVisibles(visibles);

    // Actualizar etiqueta de filtro actual
    actualizarEtiquetaFiltro(estado);

    // Mostrar/ocultar estado vacío
    mostrarEstadoVacio(visibles === 0, estado);
}

// Función para filtrar por búsqueda
function filtrarPorBusqueda(termino) {
    const todasLasFilas = document.querySelectorAll('.orden-row');
    const todasLasTarjetas = document.querySelectorAll('.orden-card-admin');

    let visibles = 0;

    todasLasFilas.forEach(fila => {
        const numeroOrden = fila.querySelector('.order-link span').textContent.toLowerCase();
        const clienteNombre = fila.querySelector('.cliente-name').textContent.toLowerCase();

        if (numeroOrden.includes(termino.toLowerCase()) ||
            clienteNombre.includes(termino.toLowerCase())) {
            fila.style.display = '';
            visibles++;
        } else {
            fila.style.display = 'none';
        }
    });

    todasLasTarjetas.forEach(tarjeta => {
        const numeroOrden = tarjeta.querySelector('h5').textContent.toLowerCase();
        const clienteNombre = tarjeta.querySelector('.cliente-name').textContent.toLowerCase();

        if (numeroOrden.includes(termino.toLowerCase()) ||
            clienteNombre.includes(termino.toLowerCase())) {
            tarjeta.closest('.col-lg-6').style.display = '';
        } else {
            tarjeta.closest('.col-lg-6').style.display = 'none';
        }
    });

    actualizarContadorVisibles(visibles);
    mostrarEstadoVacio(visibles === 0, 'búsqueda');
}

// Función para configurar vistas (tabla/tarjetas)
function configurarVistas() {
    const botonesVista = document.querySelectorAll('.view-btn');
    const vistaTabla = document.getElementById('table-view');
    const vistaTarjetas = document.getElementById('cards-view');

    botonesVista.forEach(boton => {
        boton.addEventListener('click', function() {
            const vista = this.dataset.view;

            // Actualizar botones activos
            botonesVista.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Cambiar vista
            if (vista === 'table') {
                vistaTabla.classList.remove('d-none');
                vistaTarjetas.classList.add('d-none');
            } else {
                vistaTabla.classList.add('d-none');
                vistaTarjetas.classList.remove('d-none');
            }

            // Guardar preferencia en localStorage
            localStorage.setItem('vistaOrdenes', vista);
        });
    });

    // Restaurar vista guardada
    const vistaGuardada = localStorage.getItem('vistaOrdenes');
    if (vistaGuardada && vistaGuardada === 'cards') {
        document.querySelector('[data-view="cards"]').click();
    }
}

// Función para actualizar contadores
function actualizarContadores() {
    const ordenes = document.querySelectorAll('.orden-row');

    let total = 0;
    let pendientes = 0;
    let pagadas = 0;
    let completadas = 0;

    ordenes.forEach(orden => {
        total++;
        const estado = orden.dataset.estado;

        switch(estado) {
            case 'PENDIENTE':
                pendientes++;
                break;
            case 'PAGADA':
                pagadas++;
                break;
            case 'COMPLETADA':
                completadas++;
                break;
        }
    });

    // Actualizar contadores en las estadísticas
    animarContador('totalOrdenes', total);
    animarContador('pendientesCount', pendientes);
    animarContador('pagadasCount', pagadas);
    animarContador('completadasCount', completadas);

    // Actualizar contadores en los filtros
    document.getElementById('count-TODAS').textContent = total;
    document.getElementById('count-PENDIENTE').textContent = pendientes;
    document.getElementById('count-PAGADA').textContent = pagadas;
    document.getElementById('count-COMPLETADA').textContent = completadas;

    // Actualizar contador de "Hoy" si existe
    const ordenesHoy = document.querySelectorAll('.orden-row').length; // Simplificado
    const countHoy = document.getElementById('count-HOY');
    if (countHoy) {
        countHoy.textContent = ordenesHoy;
    }
}

// Función para animar contadores
function animarContador(elementoId, valorFinal) {
    const elemento = document.getElementById(elementoId);
    if (!elemento) return;

    const valorInicial = 0;
    const duracion = 1500;
    const incremento = Math.ceil(valorFinal / 50);
    let valorActual = valorInicial;

    const timer = setInterval(() => {
        valorActual += incremento;
        if (valorActual >= valorFinal) {
            valorActual = valorFinal;
            clearInterval(timer);
        }
        elemento.textContent = valorActual;
    }, duracion / 50);
}

// Función para actualizar contador de órdenes visibles
function actualizarContadorVisibles(cantidad) {
    const elemento = document.getElementById('ordenesVisibles');
    if (elemento) {
        elemento.textContent = cantidad;
    }
}

// Función para actualizar etiqueta de filtro actual
function actualizarEtiquetaFiltro(filtro) {
    const etiqueta = document.getElementById('currentFilterLabel');
    if (!etiqueta) return;

    const etiquetas = {
        'TODOS': '- Todas las órdenes',
        'PENDIENTE': '- Órdenes pendientes',
        'PAGADA': '- Órdenes pagadas',
        'COMPLETADA': '- Órdenes completadas',
        'CANCELADA': '- Órdenes canceladas',
        'hoy': '- Órdenes de hoy',
        'búsqueda': '- Resultados de búsqueda'
    };

    etiqueta.textContent = etiquetas[filtro] || '- Filtro personalizado';
}

// Función para mostrar/ocultar estado vacío
function mostrarEstadoVacio(mostrar, filtro) {
    let estadoVacio = document.getElementById('empty-state');

    if (mostrar && !estadoVacio) {
        // Crear elemento de estado vacío dinámicamente
        estadoVacio = document.createElement('div');
        estadoVacio.id = 'empty-state';
        estadoVacio.className = 'empty-state';
        estadoVacio.innerHTML = `
            <div class="empty-state-content">
                <div class="empty-icon">
                    <i class="fas fa-search"></i>
                </div>
                <h3 id="empty-title">No se encontraron órdenes</h3>
                <p id="empty-message">No hay órdenes que coincidan con los filtros seleccionados.</p>
                <div class="empty-actions">
                    <button class="btn btn-primary" onclick="limpiarFiltros()">
                        <i class="fas fa-list"></i>
                        Ver Todas las Órdenes
                    </button>
                </div>
            </div>
        `;

        // Insertar antes del cierre de ordenes-card
        const ordenesCard = document.querySelector('.ordenes-card');
        ordenesCard.appendChild(estadoVacio);
    }

    if (estadoVacio) {
        estadoVacio.style.display = mostrar ? 'block' : 'none';

        // Actualizar mensaje según el filtro
        const titulo = estadoVacio.querySelector('#empty-title');
        const mensaje = estadoVacio.querySelector('#empty-message');

        if (filtro === 'búsqueda') {
            titulo.textContent = 'No se encontraron resultados';
            mensaje.textContent = 'Intenta con otros términos de búsqueda.';
        } else {
            titulo.textContent = `No hay órdenes ${filtro.toLowerCase()}`;
            mensaje.textContent = `No se encontraron órdenes con el estado "${filtro}".`;
        }
    }
}

// Función para limpiar filtros
function limpiarFiltros() {
    // Limpiar búsqueda
    const inputBusqueda = document.querySelector('.search-input');
    if (inputBusqueda) {
        inputBusqueda.value = '';
    }

    // Activar filtro "Todas"
    const filtroTodas = document.querySelector('.btn-status-filter[href*="ordenes"]');
    if (filtroTodas) {
        filtroTodas.click();
    }

    // Mostrar todas las órdenes
    document.querySelectorAll('.orden-row').forEach(fila => {
        fila.style.display = '';
    });

    document.querySelectorAll('.orden-card-admin').forEach(tarjeta => {
        tarjeta.closest('.col-lg-6').style.display = '';
    });

    // Actualizar contadores
    const totalOrdenes = document.querySelectorAll('.orden-row').length;
    actualizarContadorVisibles(totalOrdenes);
    actualizarEtiquetaFiltro('TODOS');
    mostrarEstadoVacio(false);
}

// Función para configurar eventos adicionales
function configurarEventos() {
    // Configurar tooltips
    configurarTooltips();

    // Configurar efectos hover en las tarjetas de estadísticas
    const statsCards = document.querySelectorAll('.stat-card');
    statsCards.forEach(card => {
        card.addEventListener('click', function() {
            const tipo = this.querySelector('.stat-icon i').classList[1]; // Obtener tipo del icono

            switch(tipo) {
                case 'fa-clipboard-list':
                    limpiarFiltros();
                    break;
                case 'fa-clock':
                    aplicarFiltroDesdeStats('PENDIENTE');
                    break;
                case 'fa-credit-card':
                    aplicarFiltroDesdeStats('PAGADA');
                    break;
                case 'fa-check-circle':
                    aplicarFiltroDesdeStats('COMPLETADA');
                    break;
            }
        });
    });

    // Configurar teclas de acceso rápido
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'f':
                    e.preventDefault();
                    document.querySelector('.search-input').focus();
                    break;
                case 'r':
                    e.preventDefault();
                    location.reload();
                    break;
            }
        }

        // Tecla Escape para limpiar filtros
        if (e.key === 'Escape') {
            limpiarFiltros();
        }
    });
}

// Función para aplicar filtro desde estadísticas
function aplicarFiltroDesdeStats(estado) {
    const filtro = document.querySelector(`.btn-status-filter[href*="${estado}"]`);
    if (filtro) {
        filtro.click();
    }
}

// Función para editar orden (placeholder)
function editarOrden(ordenId) {
    // Mostrar modal de edición o redirigir a página de edición
    const modal = crearModalEdicion(ordenId);
    document.body.appendChild(modal);

    // Agregar animación de entrada
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.querySelector('.modal-content').style.transform = 'scale(1)';
    }, 10);
}

// Función para crear modal de edición
function crearModalEdicion(ordenId) {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.style.cssText = `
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
        opacity: 0;
        transition: opacity 0.3s ease;
    `;

    modal.innerHTML = `
        <div class="modal-content" style="
            background: var(--card-bg);
            border: 1px solid var(--primary-gold);
            border-radius: 15px;
            padding: 2rem;
            max-width: 500px;
            width: 90%;
            transform: scale(0.8);
            transition: transform 0.3s ease;
        ">
            <div class="modal-header" style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                color: var(--primary-gold);
            ">
                <h3>Editar Orden #${ordenId}</h3>
                <button class="modal-close" onclick="cerrarModalEdicion(this)" style="
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    color: var(--text-muted);
                    cursor: pointer;
                ">&times;</button>
            </div>
            <div class="modal-body">
                <p style="color: var(--text-light); margin-bottom: 1.5rem;">
                    Esta funcionalidad redirigirá a la página de edición detallada de la orden.
                </p>
                <div style="display: flex; gap: 1rem;">
                    <button class="btn btn-primary" onclick="window.location.href='/admin/ordenes/${ordenId}/editar'">
                        <i class="fas fa-edit"></i>
                        Ir a Editar
                    </button>
                    <button class="btn btn-secondary" onclick="cerrarModalEdicion(this)">
                        Cancelar
                    </button>
                </div>
            </div>
        </div>
    `;

    // Cerrar modal al hacer clic fuera
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            cerrarModalEdicion(modal.querySelector('.modal-close'));
        }
    });

    return modal;
}

// Función para cerrar modal de edición
function cerrarModalEdicion(elemento) {
    const modal = elemento.closest('.modal-overlay');
    modal.style.opacity = '0';
    modal.querySelector('.modal-content').style.transform = 'scale(0.8)';

    setTimeout(() => {
        modal.remove();
    }, 300);
}

// Función para aplicar animaciones
function aplicarAnimaciones() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
            }
        });
    }, { threshold: 0.1 });

    const elementos = document.querySelectorAll('.stat-card, .filters-card, .ordenes-card');
    elementos.forEach(elemento => observer.observe(elemento));
}

// Función para configurar tooltips
function configurarTooltips() {
    const elementosConTooltip = document.querySelectorAll('[title]');

    elementosConTooltip.forEach(elemento => {
        elemento.addEventListener('mouseenter', function(e) {
            mostrarTooltip(e, this.getAttribute('title'));
        });

        elemento.addEventListener('mouseleave', function() {
            ocultarTooltip();
        });
    });
}

// Función para mostrar tooltip
function mostrarTooltip(e, texto) {
    let tooltip = document.getElementById('custom-tooltip');

    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'custom-tooltip';
        tooltip.style.cssText = `
            position: absolute;
            background: var(--card-bg);
            color: var(--text-light);
            padding: 0.5rem 1rem;
            border-radius: 8px;
            font-size: 0.8rem;
            z-index: 1001;
            border: 1px solid var(--primary-gold);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
            pointer-events: none;
            white-space: nowrap;
        `;
        document.body.appendChild(tooltip);
    }

    tooltip.textContent = texto;
    tooltip.style.display = 'block';
    tooltip.style.left = e.pageX + 10 + 'px';
    tooltip.style.top = e.pageY - 30 + 'px';
}

// Función para ocultar tooltip
function ocultarTooltip() {
    const tooltip = document.getElementById('custom-tooltip');
    if (tooltip) {
        tooltip.style.display = 'none';
    }
}

// Función para mostrar notificación
function mostrarNotificacion(mensaje, tipo = 'info') {
    const notificacion = document.createElement('div');
    notificacion.className = `custom-alert alert-${tipo} fade show`;
    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1050;
        max-width: 300px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;

    notificacion.innerHTML = `
        <i class="fas fa-${tipo === 'success' ? 'check-circle' : 'info-circle'}"></i>
        ${mensaje}
        <button type="button" class="btn-close" onclick="cerrarNotificacion(this)"></button>
    `;

    document.body.appendChild(notificacion);

    // Animar entrada
    setTimeout(() => {
        notificacion.style.opacity = '1';
        notificacion.style.transform = 'translateX(0)';
    }, 10);

    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        cerrarNotificacion(notificacion.querySelector('.btn-close'));
    }, 5000);
}

// Función para cerrar notificación
function cerrarNotificacion(elemento) {
    const notificacion = elemento.closest('.custom-alert');
    notificacion.style.opacity = '0';
    notificacion.style.transform = 'translateX(100%)';

    setTimeout(() => {
        notificacion.remove();
    }, 300);
}

// Función para exportar datos (futura implementación)
function exportarOrdenes() {
    mostrarNotificacion('Funcionalidad de exportación en desarrollo', 'info');
}

// Función para imprimir tabla
function imprimirTabla() {
    window.print();
}

// Inicializar al cargar la página
window.addEventListener('load', function() {
    // Foco automático en búsqueda si hay parámetros de búsqueda
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('numeroOrden')) {
        const inputBusqueda = document.querySelector('.search-input');
        if (inputBusqueda) {
            inputBusqueda.focus();
        }
    }

    // Mostrar notificación de carga completa
    console.log('Sistema de gestión de órdenes cargado completamente');
});

// Manejo de errores globales
window.addEventListener('error', function(e) {
    console.error('Error en gestión de órdenes:', e.error);
    mostrarNotificacion('Ha ocurrido un error. Por favor, recarga la página.', 'danger');
});

// Función para actualizar datos en tiempo real (futura implementación)
function actualizarDatosEnTiempoReal() {
    // Implementar WebSockets o polling para actualizaciones en tiempo real
    console.log('Actualización en tiempo real no implementada aún');
}

// Exportar funciones para uso global
window.editarOrden = editarOrden;
window.limpiarFiltros = limpiarFiltros;
window.cerrarModalEdicion = cerrarModalEdicion;
window.cerrarNotificacion = cerrarNotificacion;
window.exportarOrdenes = exportarOrdenes;
window.imprimirTabla = imprimirTabla;
