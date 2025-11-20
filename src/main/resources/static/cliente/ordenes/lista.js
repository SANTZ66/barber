// ===== VARIABLES GLOBALES =====
let currentFilter = 'TODOS';
let ordenesData = [];

// ===== FUNCIÓN DE NOTIFICACIONES =====
function showNotification(message, type = 'info') {
    let container = document.getElementById('notification-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 9999;
            pointer-events: none;
        `;
        document.body.appendChild(container);
    }

    const notification = document.createElement('div');
    notification.style.cssText = `
        background: ${type === 'success' ? '#28a745' :
        type === 'warning' ? '#ffc107' :
            type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        margin-bottom: 10px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        transform: translateX(100%);
        transition: all 0.3s ease;
        pointer-events: auto;
        font-weight: 500;
        max-width: 300px;
    `;

    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 8px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' :
        type === 'warning' ? 'exclamation-triangle' :
            type === 'error' ? 'times-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        </div>
    `;

    container.appendChild(notification);

    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===== INICIALIZACIÓN =====
function init() {
    console.log('🚀 Inicializando sistema de órdenes...');

    setupEventListeners();
    setupStatusFilters();
    loadOrdenesData();
    calculateStats();
    setupViewToggle();

    console.log('✅ Sistema inicializado correctamente');
}

// ===== CONFIGURAR EVENT LISTENERS =====
function setupEventListeners() {
    // Botón limpiar filtros
    const limpiarBtn = document.getElementById('limpiarFiltros');
    if (limpiarBtn) {
        limpiarBtn.addEventListener('click', mostrarTodasLasOrdenes);
    }
}

// ===== CONFIGURAR FILTROS POR ESTADO =====
function setupStatusFilters() {
    const filterButtons = document.querySelectorAll('.btn-status-filter');

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const status = this.getAttribute('data-status');
            aplicarFiltroEstado(status);

            // Actualizar estado visual
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
}

// ===== CARGAR DATOS DE ÓRDENES =====
function loadOrdenesData() {
    const rows = document.querySelectorAll('.orden-row');
    const cards = document.querySelectorAll('.orden-card[data-estado]');

    ordenesData = [];

    rows.forEach(row => {
        const estado = row.getAttribute('data-estado');
        if (estado) {
            ordenesData.push({
                element: row,
                estado: estado,
                type: 'row'
            });
        }
    });

    cards.forEach(card => {
        const estado = card.getAttribute('data-estado');
        if (estado) {
            ordenesData.push({
                element: card,
                estado: estado,
                type: 'card'
            });
        }
    });

    console.log(`📊 Cargadas ${ordenesData.length} órdenes`);
}

// ===== CALCULAR ESTADÍSTICAS =====
function calculateStats() {
    const stats = {
        TODOS: 0,
        PENDIENTE: 0,
        PAGADA: 0,
        COMPLETADA: 0,
        CANCELADA: 0
    };

    // Contar solo filas (no duplicar con cards)
    const rows = document.querySelectorAll('.orden-row');

    rows.forEach(row => {
        const estado = row.getAttribute('data-estado');
        if (estado && stats.hasOwnProperty(estado)) {
            stats[estado]++;
        }
        stats.TODOS++;
    });

    // Actualizar contadores en estadísticas
    updateStatCard('totalOrdenes', stats.TODOS);
    updateStatCard('pendientesCount', stats.PENDIENTE);
    updateStatCard('pagadasCount', stats.PAGADA);
    updateStatCard('completadasCount', stats.COMPLETADA);

    // Actualizar contadores en filtros
    updateFilterCount('count-TODOS', stats.TODOS);
    updateFilterCount('count-PENDIENTE', stats.PENDIENTE);
    updateFilterCount('count-PAGADA', stats.PAGADA);
    updateFilterCount('count-COMPLETADA', stats.COMPLETADA);
    updateFilterCount('count-CANCELADA', stats.CANCELADA);

    // Actualizar contadores generales
    updateGeneralCounters(stats.TODOS, stats.TODOS);

    console.log('📈 Estadísticas calculadas:', stats);
}

// ===== APLICAR FILTRO POR ESTADO =====
function aplicarFiltroEstado(estado) {
    console.log(`🔍 Aplicando filtro: ${estado}`);

    currentFilter = estado;
    let visibleCount = 0;

    // Mostrar loading
    document.querySelector('.filters-card').classList.add('loading-filter');

    setTimeout(() => {
        const rows = document.querySelectorAll('.orden-row');
        const cards = document.querySelectorAll('.orden-card[data-estado]');

        // Filtrar filas
        rows.forEach(row => {
            const rowEstado = row.getAttribute('data-estado');

            if (estado === 'TODOS' || rowEstado === estado) {
                row.style.display = '';
                row.classList.add('animate-fade-in');
                visibleCount++;
            } else {
                row.classList.add('animate-slide-out');
                setTimeout(() => {
                    row.style.display = 'none';
                    row.classList.remove('animate-slide-out');
                }, 300);
            }
        });

        // Filtrar cards
        cards.forEach(card => {
            const cardEstado = card.getAttribute('data-estado');

            if (estado === 'TODOS' || cardEstado === estado) {
                card.style.display = '';
                card.classList.add('animate-fade-in');
            } else {
                card.classList.add('animate-slide-out');
                setTimeout(() => {
                    card.style.display = 'none';
                    card.classList.remove('animate-slide-out');
                }, 300);
            }
        });

        // Actualizar contadores y UI
        updateGeneralCounters(visibleCount, document.querySelectorAll('.orden-row').length);
        updateFilterLabel(estado);
        updateFilterActiveState(estado);
        toggleEmptyState(visibleCount === 0, estado);

        // Remover loading
        document.querySelector('.filters-card').classList.remove('loading-filter');

        // Mostrar notificación
        const filterNames = {
            'TODOS': 'todas las órdenes',
            'PENDIENTE': 'órdenes pendientes',
            'PAGADA': 'órdenes pagadas',
            'COMPLETADA': 'órdenes completadas',
            'CANCELADA': 'órdenes canceladas'
        };

        showNotification(`Mostrando ${filterNames[estado]} (${visibleCount})`, 'success');

        console.log(`✅ Filtro aplicado: ${visibleCount} órdenes visibles`);
    }, 300);
}

// ===== MOSTRAR TODAS LAS ÓRDENES =====
function mostrarTodasLasOrdenes() {
    console.log('👁️ Mostrando todas las órdenes...');

    // Resetear filtro activo
    document.querySelectorAll('.btn-status-filter').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-status') === 'TODOS') {
            btn.classList.add('active');
        }
    });

    aplicarFiltroEstado('TODOS');
}

// ===== FUNCIONES DE ACTUALIZACIÓN DE UI =====
function updateStatCard(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

function updateFilterCount(elementId, value) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = value;
    }
}

function updateGeneralCounters(visible, total) {
    const ordenesVisibles = document.getElementById('ordenesVisibles');
    const ordenesTotal = document.getElementById('ordenesTotal');
    const filteredCount = document.getElementById('filteredCount');

    if (ordenesVisibles) ordenesVisibles.textContent = visible;
    if (ordenesTotal) ordenesTotal.textContent = total;
    if (filteredCount) {
        filteredCount.innerHTML = `Mostrando <span>${visible}</span> de <span>${total}</span> órdenes`;
    }
}

function updateFilterLabel(estado) {
    const label = document.getElementById('currentFilterLabel');
    if (label) {
        const filterLabels = {
            'TODOS': '- Todas las órdenes',
            'PENDIENTE': '- Órdenes pendientes',
            'PAGADA': '- Órdenes pagadas',
            'COMPLETADA': '- Órdenes completadas',
            'CANCELADA': '- Órdenes canceladas'
        };
        label.textContent = filterLabels[estado] || '- Filtro personalizado';
    }
}

function updateFilterActiveState(estado) {
    const filtersCard = document.querySelector('.filters-card');
    if (filtersCard) {
        if (estado !== 'TODOS') {
            filtersCard.classList.add('has-active-filter');
        } else {
            filtersCard.classList.remove('has-active-filter');
        }
    }
}

function toggleEmptyState(isEmpty, estado) {
    const emptyState = document.getElementById('empty-state');
    const tableView = document.getElementById('table-view');
    const cardsView = document.getElementById('cards-view');

    if (emptyState) {
        if (isEmpty && estado !== 'TODOS') {
            emptyState.style.display = 'block';
            if (tableView) tableView.style.display = 'none';
            if (cardsView) cardsView.style.display = 'none';

            // Actualizar mensaje del estado vacío
            const emptyTitle = document.getElementById('empty-title');
            const emptyMessage = document.getElementById('empty-message');

            if (emptyTitle && emptyMessage) {
                const messages = {
                    'PENDIENTE': {
                        title: 'No hay órdenes pendientes',
                        message: 'Todas tus órdenes han sido procesadas o no tienes órdenes pendientes.'
                    },
                    'PAGADA': {
                        title: 'No hay órdenes pagadas',
                        message: 'No tienes órdenes con estado pagado en este momento.'
                    },
                    'COMPLETADA': {
                        title: 'No hay órdenes completadas',
                        message: 'Aún no tienes órdenes finalizadas en tu historial.'
                    },
                    'CANCELADA': {
                        title: 'No hay órdenes canceladas',
                        message: 'No tienes órdenes canceladas en tu historial.'
                    }
                };

                const msg = messages[estado] || {
                    title: 'No hay órdenes con este estado',
                    message: 'Intenta seleccionar otro filtro para ver más órdenes.'
                };

                emptyTitle.textContent = msg.title;
                emptyMessage.textContent = msg.message;
            }
        } else {
            emptyState.style.display = 'none';
            if (tableView) tableView.style.display = 'block';
        }
    }
}

// ===== CONFIGURAR TOGGLE DE VISTA =====
// ===== CONFIGURAR TOGGLE DE VISTA CORREGIDO =====
function setupViewToggle() {
    const viewButtons = document.querySelectorAll('.view-btn');
    const tableView = document.getElementById('table-view');
    const cardsView = document.getElementById('cards-view');

    console.log('🔄 Configurando toggle de vista...');
    console.log('Table view:', tableView);
    console.log('Cards view:', cardsView);

    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const view = this.getAttribute('data-view');
            console.log(`🎯 Cambiando a vista: ${view}`);

            // Actualizar botones
            viewButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Cambiar vista
            if (view === 'table') {
                // Mostrar tabla
                if (tableView) {
                    tableView.classList.remove('d-none');
                    tableView.style.display = 'block';
                }
                // Ocultar cards
                if (cardsView) {
                    cardsView.classList.add('d-none');
                    cardsView.style.display = 'none';
                }
            } else if (view === 'cards') {
                // Ocultar tabla
                if (tableView) {
                    tableView.classList.add('d-none');
                    tableView.style.display = 'none';
                }
                // Mostrar cards
                if (cardsView) {
                    cardsView.classList.remove('d-none');
                    cardsView.style.display = 'block';
                }
            }

            // Aplicar filtro actual a la nueva vista
            aplicarFiltroEstado(currentFilter);

            showNotification(`Vista cambiada a ${view === 'table' ? 'tabla' : 'tarjetas'}`, 'info');
        });
    });
}

// ===== APLICAR FILTRO CORREGIDO =====
function aplicarFiltroEstado(estado) {
    console.log(`🔍 Aplicando filtro: ${estado}`);

    currentFilter = estado;
    let visibleCount = 0;

    // Mostrar loading
    document.querySelector('.filters-card').classList.add('loading-filter');

    setTimeout(() => {
        // Filtrar filas de tabla
        const rows = document.querySelectorAll('.orden-row');
        rows.forEach(row => {
            const rowEstado = row.getAttribute('data-estado');

            if (estado === 'TODOS' || rowEstado === estado) {
                row.style.display = '';
                row.classList.remove('hidden');
                row.classList.add('animate-fade-in');
                visibleCount++;
            } else {
                row.classList.add('animate-slide-out', 'hidden');
                setTimeout(() => {
                    row.style.display = 'none';
                    row.classList.remove('animate-slide-out');
                }, 300);
            }
        });

        // Filtrar cards
        const cards = document.querySelectorAll('.orden-card[data-estado]');
        cards.forEach(card => {
            const cardEstado = card.getAttribute('data-estado');
            const cardContainer = card.closest('.col-lg-6, .col-xl-4');

            if (estado === 'TODOS' || cardEstado === estado) {
                if (cardContainer) {
                    cardContainer.style.display = '';
                }
                card.style.display = '';
                card.classList.remove('hidden');
                card.classList.add('animate-fade-in');
            } else {
                card.classList.add('animate-slide-out', 'hidden');
                setTimeout(() => {
                    if (cardContainer) {
                        cardContainer.style.display = 'none';
                    }
                    card.style.display = 'none';
                    card.classList.remove('animate-slide-out');
                }, 300);
            }
        });

        // Actualizar contadores y UI
        updateGeneralCounters(visibleCount, document.querySelectorAll('.orden-row').length);
        updateFilterLabel(estado);
        updateFilterActiveState(estado);
        toggleEmptyState(visibleCount === 0, estado);

        // Remover loading
        document.querySelector('.filters-card').classList.remove('loading-filter');

        // Mostrar notificación
        const filterNames = {
            'TODOS': 'todas las órdenes',
            'PENDIENTE': 'órdenes pendientes',
            'PAGADA': 'órdenes pagadas',
            'COMPLETADA': 'órdenes completadas',
            'CANCELADA': 'órdenes canceladas'
        };

        showNotification(`Mostrando ${filterNames[estado]} (${visibleCount})`, 'success');

        console.log(`✅ Filtro aplicado: ${visibleCount} órdenes visibles`);
    }, 300);
}

// ===== FUNCIÓN PARA MANEJAR ESTADO VACÍO CORREGIDA =====
function toggleEmptyState(isEmpty, estado) {
    const emptyState = document.getElementById('empty-state');
    const tableView = document.getElementById('table-view');
    const cardsView = document.getElementById('cards-view');

    if (emptyState) {
        if (isEmpty && estado !== 'TODOS') {
            emptyState.style.display = 'block';

            // Ocultar ambas vistas
            if (tableView) {
                tableView.style.display = 'none';
                tableView.classList.add('d-none');
            }
            if (cardsView) {
                cardsView.style.display = 'none';
                cardsView.classList.add('d-none');
            }

            // Actualizar mensaje del estado vacío
            const emptyTitle = document.getElementById('empty-title');
            const emptyMessage = document.getElementById('empty-message');

            if (emptyTitle && emptyMessage) {
                const messages = {
                    'PENDIENTE': {
                        title: 'No hay órdenes pendientes',
                        message: 'Todas tus órdenes han sido procesadas o no tienes órdenes pendientes.'
                    },
                    'PAGADA': {
                        title: 'No hay órdenes pagadas',
                        message: 'No tienes órdenes con estado pagado en este momento.'
                    },
                    'COMPLETADA': {
                        title: 'No hay órdenes completadas',
                        message: 'Aún no tienes órdenes finalizadas en tu historial.'
                    },
                    'CANCELADA': {
                        title: 'No hay órdenes canceladas',
                        message: 'No tienes órdenes canceladas en tu historial.'
                    }
                };

                const msg = messages[estado] || {
                    title: 'No hay órdenes con este estado',
                    message: 'Intenta seleccionar otro filtro para ver más órdenes.'
                };

                emptyTitle.textContent = msg.title;
                emptyMessage.textContent = msg.message;
            }
        } else {
            emptyState.style.display = 'none';

            // Mostrar la vista activa
            const activeViewBtn = document.querySelector('.view-btn.active');
            const activeView = activeViewBtn ? activeViewBtn.getAttribute('data-view') : 'table';

            if (activeView === 'table') {
                if (tableView) {
                    tableView.style.display = 'block';
                    tableView.classList.remove('d-none');
                }
                if (cardsView) {
                    cardsView.style.display = 'none';
                    cardsView.classList.add('d-none');
                }
            } else {
                if (tableView) {
                    tableView.style.display = 'none';
                    tableView.classList.add('d-none');
                }
                if (cardsView) {
                    cardsView.style.display = 'block';
                    cardsView.classList.remove('d-none');
                }
            }
        }
    }
}

// ===== FUNCIÓN PARA CANCELAR ORDEN =====
function cancelarOrden(ordenId) {
    if (confirm('¿Estás seguro de que deseas cancelar esta orden?')) {
        // Aquí iría la lógica para cancelar la orden
        showNotification('Orden cancelada correctamente', 'success');

        // Recargar estadísticas
        setTimeout(() => {
            calculateStats();
        }, 500);
    }
}

// ===== INICIALIZAR CUANDO EL DOM ESTÉ LISTO =====
document.addEventListener('DOMContentLoaded', function() {
    init();
});

// ===== FUNCIONES ADICIONALES =====
function refreshData() {
    loadOrdenesData();
    calculateStats();
    aplicarFiltroEstado(currentFilter);
}

// Exportar funciones para uso global
window.mostrarTodasLasOrdenes = mostrarTodasLasOrdenes;
window.cancelarOrden = cancelarOrden;
window.refreshData = refreshData;
