document.addEventListener('DOMContentLoaded', function() {
    inicializarServicios();
    configurarFiltros();
    configurarConfirmaciones();
    aplicarAnimaciones();
});

function inicializarServicios() {
    console.log('Gestión de servicios inicializada');
    configurarTooltips();
    configurarTeclasRapidas();
}

function configurarFiltros() {
    const filtroCategoria = document.getElementById('filtroCategoria');
    const filtroEstado = document.getElementById('filtroEstado');

    if (filtroCategoria) {
        filtroCategoria.addEventListener('change', aplicarFiltros);
    }

    if (filtroEstado) {
        filtroEstado.addEventListener('change', aplicarFiltros);
    }
}

function aplicarFiltros() {
    const filtroCategoria = document.getElementById('filtroCategoria')?.value || '';
    const filtroEstado = document.getElementById('filtroEstado')?.value || '';
    const filas = document.querySelectorAll('.servicio-row');

    filas.forEach(fila => {
        const categoria = fila.dataset.categoria || '';
        const estado = fila.dataset.estado || '';

        const mostrarCategoria = !filtroCategoria || categoria === filtroCategoria;
        const mostrarEstado = !filtroEstado || estado === filtroEstado;

        if (mostrarCategoria && mostrarEstado) {
            fila.style.display = '';
            fila.classList.remove('hidden');
        } else {
            fila.style.display = 'none';
            fila.classList.add('hidden');
        }
    });

    actualizarContadorFiltros();
}

function actualizarContadorFiltros() {
    const filasVisibles = document.querySelectorAll('.servicio-row:not(.hidden)').length;
    const totalFilas = document.querySelectorAll('.servicio-row').length;

    console.log(`Mostrando ${filasVisibles} de ${totalFilas} servicios`);
}

function confirmarDesactivacion(event, elemento) {
    event.preventDefault();

    const modal = crearModalConfirmacion({
        titulo: 'Desactivar Servicio',
        mensaje: '¿Estás seguro de que deseas desactivar este servicio? Los clientes no podrán reservarlo.',
        icono: 'fas fa-toggle-off',
        tipo: 'warning',
        onConfirmar: () => {
            elemento.closest('form').submit();
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
    return false;
}

function confirmarActivacion(event, elemento) {
    event.preventDefault();

    const modal = crearModalConfirmacion({
        titulo: 'Activar Servicio',
        mensaje: '¿Estás seguro de que deseas activar este servicio? Los clientes podrán reservarlo nuevamente.',
        icono: 'fas fa-toggle-on',
        tipo: 'success',
        onConfirmar: () => {
            elemento.closest('form').submit();
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
    return false;
}

function confirmarEliminacion(event, elemento) {
    event.preventDefault();

    const modal = crearModalConfirmacion({
        titulo: 'Eliminar Servicio',
        mensaje: '⚠️ ¿Estás seguro de que deseas eliminar este servicio? Esta acción no se puede deshacer y afectará las reservas existentes.',
        icono: 'fas fa-trash',
        tipo: 'danger',
        onConfirmar: () => {
            elemento.closest('form').submit();
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
    return false;
}

function crearModalConfirmacion({ titulo, mensaje, icono, tipo, onConfirmar }) {
    // Reutilizar la función del archivo anterior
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

    const tipoClases = {
        'success': 'success-green',
        'warning': 'warning-orange',
        'danger': 'danger-red',
        'info': 'info-blue'
    };

    const tipoColor = tipoClases[tipo] || 'info-blue';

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
                align-items: center;
                gap: 1rem;
                margin-bottom: 1.5rem;
                color: var(--primary-gold);
            ">
                <div class="modal-icon" style="
                    width: 50px;
                    height: 50px;
                    background: linear-gradient(135deg, var(--${tipoColor}), var(--${tipoColor}));
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 1.2rem;
                ">
                    <i class="${icono}"></i>
                </div>
                <h3 style="margin: 0; flex: 1;">${titulo}</h3>
                <button class="modal-close" onclick="cerrarModal(this)" style="
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    color: var(--text-muted);
                    cursor: pointer;
                    padding: 0.25rem;
                ">&times;</button>
            </div>
            <div class="modal-body" style="
                color: var(--text-light);
                margin-bottom: 2rem;
                line-height: 1.6;
            ">
                <p style="margin: 0;">${mensaje}</p>
            </div>
            <div class="modal-footer" style="
                display: flex;
                gap: 1rem;
                justify-content: flex-end;
            ">
                <button class="btn-modal-cancel" onclick="cerrarModal(this)" style="
                    background: var(--light-gray);
                    border: 1px solid rgba(212, 175, 55, 0.3);
                    border-radius: 8px;
                    color: var(--text-light);
                    padding: 0.75rem 1.5rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">
                    Cancelar
                </button>
                <button class="btn-modal-confirm" style="
                    background: linear-gradient(135deg, var(--${tipoColor}), var(--${tipoColor}));
                    border: none;
                    border-radius: 8px;
                    color: white;
                    padding: 0.75rem 1.5rem;
                    cursor: pointer;
                    transition: all 0.3s ease;
                    font-weight: 600;
                ">
                    Confirmar
                </button>
            </div>
        </div>
    `;

    modal.querySelector('.btn-modal-confirm').addEventListener('click', () => {
        cerrarModal(modal.querySelector('.modal-close'));
        onConfirmar();
    });

    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            cerrarModal(modal.querySelector('.modal-close'));
        }
    });

    return modal;
}

function mostrarModal(modal) {
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.querySelector('.modal-content').style.transform = 'scale(1)';
    }, 10);
}

function cerrarModal(elemento) {
    const modal = elemento.closest('.modal-overlay');
    modal.style.opacity = '0';
    modal.querySelector('.modal-content').style.transform = 'scale(0.8)';

    setTimeout(() => {
        modal.remove();
    }, 300);
}

function configurarTooltips() {
    const elementosConTooltip = document.querySelectorAll('[title]');
    elementosConTooltip.forEach(elemento => {
        elemento.addEventListener('mouseenter', function(e) {
            mostrarTooltip(e, this.getAttribute('title'));
        });
        elemento.addEventListener('mouseleave', ocultarTooltip);
    });
}

function mostrarTooltip(e, texto) {
    let tooltip = document.getElementById('custom-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'custom-tooltip';
        tooltip.className = 'tooltip-custom';
        document.body.appendChild(tooltip);
    }

    tooltip.textContent = texto;
    tooltip.style.left = e.pageX + 10 + 'px';
    tooltip.style.top = e.pageY - 30 + 'px';
    tooltip.classList.add('show');
}

function ocultarTooltip() {
    const tooltip = document.getElementById('custom-tooltip');
    if (tooltip) {
        tooltip.classList.remove('show');
    }
}

function configurarTeclasRapidas() {
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'n':
                    e.preventDefault();
                    const btnNuevo = document.querySelector('.btn-nuevo');
                    if (btnNuevo) btnNuevo.click();
                    break;
                case 'b':
                    e.preventDefault();
                    const btnVolver = document.querySelector('.btn-volver');
                    if (btnVolver) btnVolver.click();
                    break;
            }
        }
    });
}

function aplicarAnimaciones() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in-up');
            }
        });
    }, { threshold: 0.1 });

    const elementos = document.querySelectorAll('.stat-card, .servicios-card, .empty-state');
    elementos.forEach(elemento => observer.observe(elemento));
}

// Exportar funciones globales
window.cerrarModal = cerrarModal;
window.confirmarDesactivacion = confirmarDesactivacion;
window.confirmarActivacion = confirmarActivacion;
window.confirmarEliminacion = confirmarEliminacion;
