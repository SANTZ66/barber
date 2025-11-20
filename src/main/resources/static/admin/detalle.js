document.addEventListener('DOMContentLoaded', function() {
    inicializarDetalleOrden();
    configurarFormularios();
    configurarEventos();
    aplicarAnimaciones();
});

// Función principal de inicialización
function inicializarDetalleOrden() {
    console.log('Detalle de orden inicializado');
    configurarTooltips();
    verificarEstadoOrden();
    configurarTeclaRapida();
}

// Función para configurar formularios
function configurarFormularios() {
    // Configurar formulario de actualización de estado de orden
    const formEstado = document.querySelector('.estado-form');
    if (formEstado) {
        formEstado.addEventListener('submit', function(e) {
            e.preventDefault();
            confirmarActualizacionEstado(this);
        });
    }

    // Configurar formulario de actualización de estado de pago
    const formPago = document.querySelector('.pago-form');
    if (formPago) {
        formPago.addEventListener('submit', function(e) {
            e.preventDefault();
            confirmarActualizacionPago(this);
        });
    }

    // Configurar formulario de cancelación
    const formCancelar = document.querySelector('.cancel-form');
    if (formCancelar) {
        formCancelar.addEventListener('submit', function(e) {
            e.preventDefault();
            confirmarCancelacion(this);
        });
    }
}

// Función para confirmar actualización de estado de orden
function confirmarActualizacionEstado(form) {
    const selectEstado = form.querySelector('#estado');
    const estadoActual = selectEstado.dataset.estadoActual || 'actual';
    const nuevoEstado = selectEstado.value;

    if (estadoActual === nuevoEstado) {
        mostrarNotificacion('No se han realizado cambios en el estado.', 'info');
        return;
    }

    const modal = crearModalConfirmacion({
        titulo: 'Confirmar Actualización de Estado',
        mensaje: `¿Estás seguro de cambiar el estado de la orden a "${nuevoEstado}"?`,
        icono: 'fas fa-edit',
        tipo: 'warning',
        onConfirmar: () => {
            enviarFormulario(form, 'Actualizando estado de orden...');
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
}

// Función para confirmar actualización de estado de pago
function confirmarActualizacionPago(form) {
    const selectEstadoPago = form.querySelector('#estadoPago');
    const nuevoEstado = selectEstadoPago.value;

    let mensaje = `¿Estás seguro de cambiar el estado del pago a "${nuevoEstado}"?`;
    let tipo = 'warning';

    if (nuevoEstado === 'REEMBOLSADO') {
        mensaje = '⚠️ Al marcar un pago como REEMBOLSADO, la orden se cancelará automáticamente. ¿Deseas continuar?';
        tipo = 'danger';
    }

    const modal = crearModalConfirmacion({
        titulo: 'Confirmar Actualización de Pago',
        mensaje: mensaje,
        icono: 'fas fa-credit-card',
        tipo: tipo,
        onConfirmar: () => {
            enviarFormulario(form, 'Actualizando estado de pago...');
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
}

// Función para confirmar cancelación
function confirmarCancelacion(form) {
    const modal = crearModalConfirmacion({
        titulo: 'Confirmar Cancelación de Orden',
        mensaje: '⚠️ ¿Estás seguro de que deseas cancelar esta orden? Esta acción también cancelará la cita asociada y no se puede deshacer.',
        icono: 'fas fa-times-circle',
        tipo: 'danger',
        onConfirmar: () => {
            enviarFormulario(form, 'Cancelando orden...');
        }
    });

    document.body.appendChild(modal);
    mostrarModal(modal);
}

// Función para crear modal de confirmación
function crearModalConfirmacion({ titulo, mensaje, icono, tipo, onConfirmar }) {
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
        'info': 'info-blue',
        'warning': 'warning-orange',
        'danger': 'danger-red',
        'success': 'success-green'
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

    // Configurar eventos
    modal.querySelector('.btn-modal-confirm').addEventListener('click', () => {
        cerrarModal(modal.querySelector('.modal-close'));
        onConfirmar();
    });

    // Cerrar modal al hacer clic fuera
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            cerrarModal(modal.querySelector('.modal-close'));
        }
    });

    // Cerrar con Escape
    const handleEscape = (e) => {
        if (e.key === 'Escape') {
            cerrarModal(modal.querySelector('.modal-close'));
            document.removeEventListener('keydown', handleEscape);
        }
    };
    document.addEventListener('keydown', handleEscape);

    return modal;
}

// Función para mostrar modal
function mostrarModal(modal) {
    setTimeout(() => {
        modal.style.opacity = '1';
        modal.querySelector('.modal-content').style.transform = 'scale(1)';
    }, 10);
}

// Función para cerrar modal
function cerrarModal(elemento) {
    const modal = elemento.closest('.modal-overlay');
    modal.style.opacity = '0';
    modal.querySelector('.modal-content').style.transform = 'scale(0.8)';

    setTimeout(() => {
        modal.remove();
    }, 300);
}

// Función para enviar formulario con loading
function enviarFormulario(form, mensajeCarga) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Mostrar estado de carga
    submitBtn.innerHTML = `
        <i class="fas fa-spinner fa-spin"></i>
        ${mensajeCarga}
    `;
    submitBtn.disabled = true;
    form.classList.add('loading');

    // Simular delay para mostrar loading (remover en producción)
    setTimeout(() => {
        form.submit();
    }, 1000);
}

// Función para configurar eventos adicionales
function configurarEventos() {
    // Configurar select de estado con validaciones
    const selectEstado = document.querySelector('#estado');
    if (selectEstado) {
        selectEstado.addEventListener('change', function() {
            validarCambioEstado(this);
        });
    }

    // Configurar select de estado de pago con validaciones
    const selectEstadoPago = document.querySelector('#estadoPago');
    if (selectEstadoPago) {
        selectEstadoPago.addEventListener('change', function() {
            validarCambioEstadoPago(this);
        });
    }

    // Configurar botones con efectos hover mejorados
    configurarEfectosHover();

    // Configurar impresión
    configurarImpresion();
}

// Función para validar cambio de estado
function validarCambioEstado(select) {
    const nuevoEstado = select.value;
    const estadoActual = select.dataset.estadoActual;

    // Validaciones de negocio
    const validaciones = {
        'COMPLETADA': () => {
            const tienePago = document.querySelector('.pago-info-card') !== null;
            if (!tienePago) {
                mostrarNotificacion('No se puede completar una orden sin pago registrado.', 'warning');
                select.value = estadoActual;
                return false;
            }
            return true;
        },
        'CANCELADA': () => {
            if (estadoActual === 'COMPLETADA') {
                mostrarNotificacion('No se puede cancelar una orden que ya está completada.', 'error');
                select.value = estadoActual;
                return false;
            }
            return true;
        }
    };

    if (validaciones[nuevoEstado]) {
        return validaciones[nuevoEstado]();
    }

    return true;
}

// Función para validar cambio de estado de pago
function validarCambioEstadoPago(select) {
    const nuevoEstado = select.value;

    if (nuevoEstado === 'REEMBOLSADO') {
        // Mostrar advertencia visual
        select.style.borderColor = 'var(--danger-red)';
        select.style.boxShadow = '0 0 0 0.2rem rgba(220, 53, 69, 0.25)';

        setTimeout(() => {
            select.style.borderColor = '';
            select.style.boxShadow = '';
        }, 3000);
    }
}

// Función para verificar estado de la orden
function verificarEstadoOrden() {
    const estadoBadge = document.querySelector('.status-badge');
    if (estadoBadge) {
        const estado = estadoBadge.textContent.trim();

        // Deshabilitar acciones según el estado
        if (estado === 'CANCELADA' || estado === 'COMPLETADA') {
            const btnCancelar = document.querySelector('.btn-cancel');
            if (btnCancelar) {
                btnCancelar.disabled = true;
                btnCancelar.title = `No se puede cancelar una orden ${estado.toLowerCase()}`;
            }
        }

        // Agregar indicadores visuales según el estado
        agregarIndicadoresVisuales(estado);
    }
}

// Función para agregar indicadores visuales
function agregarIndicadoresVisuales(estado) {
    const ordenCard = document.querySelector('.orden-info-card');
    if (ordenCard) {
        // Remover clases anteriores
        ordenCard.classList.remove('orden-pendiente', 'orden-pagada', 'orden-completada', 'orden-cancelada');

        // Agregar clase según estado
        switch(estado) {
            case 'PENDIENTE':
                ordenCard.classList.add('orden-pendiente');
                break;
            case 'PAGADA':
                ordenCard.classList.add('orden-pagada');
                break;
            case 'COMPLETADA':
                ordenCard.classList.add('orden-completada');
                break;
            case 'CANCELADA':
                ordenCard.classList.add('orden-cancelada');
                break;
        }
    }
}

// Función para configurar efectos hover mejorados
function configurarEfectosHover() {
    // Efectos para detail-items
    const detailItems = document.querySelectorAll('.detail-item');
    detailItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            this.style.transform = 'translateX(5px)';
        });

        item.addEventListener('mouseleave', function() {
            this.style.transform = 'translateX(0)';
        });
    });

    // Efectos para filas de servicios
    const servicioRows = document.querySelectorAll('.servicio-row');
    servicioRows.forEach(row => {
        row.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.02)';
            this.style.zIndex = '10';
        });

        row.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1)';
            this.style.zIndex = '1';
        });
    });
}

// Función para configurar teclas rápidas
function configurarTeclaRapida() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + teclas
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'p':
                    e.preventDefault();
                    imprimirDetalle();
                    break;
                case 's':
                    e.preventDefault();
                    const btnUpdate = document.querySelector('.btn-update');
                    if (btnUpdate && !btnUpdate.disabled) {
                        btnUpdate.click();
                    }
                    break;
                case 'b':
                    e.preventDefault();
                    const btnBack = document.querySelector('.btn-back');
                    if (btnBack) {
                        btnBack.click();
                    }
                    break;
            }
        }

        // Tecla Escape para cerrar modales
        if (e.key === 'Escape') {
            const modal = document.querySelector('.modal-overlay');
            if (modal) {
                cerrarModal(modal.querySelector('.modal-close'));
            }
        }
    });
}

// Función para configurar impresión
function configurarImpresion() {
    // Agregar botón de impresión si no existe
    const headerActions = document.querySelector('.header-actions');
    if (headerActions && !document.querySelector('.btn-print')) {
        const btnPrint = document.createElement('button');
        btnPrint.className = 'btn-refresh btn-print';
        btnPrint.innerHTML = '<i class="fas fa-print"></i> Imprimir';
        btnPrint.addEventListener('click', imprimirDetalle);
        headerActions.appendChild(btnPrint);
    }
}

// Función para imprimir detalle
function imprimirDetalle() {
    // Crear ventana de impresión optimizada
    const contenidoImpresion = generarContenidoImpresion();
    const ventanaImpresion = window.open('', '_blank');

    ventanaImpresion.document.write(contenidoImpresion);
    ventanaImpresion.document.close();

    ventanaImpresion.onload = function() {
        ventanaImpresion.print();
        ventanaImpresion.close();
    };
}

// Función para generar contenido de impresión
function generarContenidoImpresion() {
    const numeroOrden = document.querySelector('.detail-content span')?.textContent || 'N/A';
    const fechaActual = new Date().toLocaleDateString('es-ES');

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Detalle de Orden - ${numeroOrden}</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 20px; color: #333; }
                .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #D4AF37; padding-bottom: 20px; }
                .logo { font-size: 24px; font-weight: bold; color: #D4AF37; }
                .info-section { margin-bottom: 25px; }
                .info-title { font-size: 18px; font-weight: bold; color: #D4AF37; margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px; }
                .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
                .info-item { margin-bottom: 8px; }
                .info-label { font-weight: bold; color: #666; }
                .table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                .table th, .table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                .table th { background-color: #f5f5f5; font-weight: bold; }
                .total-row { background-color: #f9f9f9; font-weight: bold; }
                .status-badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
                .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #666; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            ${generarHTMLImpresion()}
        </body>
        </html>
    `;
}

// Función para generar HTML de impresión
function generarHTMLImpresion() {
    const ordenInfo = extraerInformacionOrden();

    return `
        <div class="header">
            <div class="logo">BARBER SHOP</div>
            <h2>Detalle de Orden</h2>
            <p>Fecha de impresión: ${new Date().toLocaleDateString('es-ES')}</p>
        </div>

        <div class="info-section">
            <div class="info-title">Información de la Orden</div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Nº Orden:</span> ${ordenInfo.numero}
                </div>
                <div class="info-item">
                    <span class="info-label">Estado:</span> ${ordenInfo.estado}
                </div>
                <div class="info-item">
                    <span class="info-label">Cliente:</span> ${ordenInfo.cliente}
                </div>
                <div class="info-item">
                    <span class="info-label">Fecha:</span> ${ordenInfo.fecha}
                </div>
                <div class="info-item">
                    <span class="info-label">Barbero:</span> ${ordenInfo.barbero}
                </div>
                <div class="info-item">
                    <span class="info-label">Total:</span> ${ordenInfo.total}
                </div>
            </div>
        </div>

        ${ordenInfo.cita ? `
        <div class="info-section">
            <div class="info-title">Información de la Cita</div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Fecha:</span> ${ordenInfo.cita.fecha}
                </div>
                <div class="info-item">
                    <span class="info-label">Hora:</span> ${ordenInfo.cita.hora}
                </div>
            </div>
        </div>
        ` : ''}

        <div class="info-section">
            <div class="info-title">Servicios</div>
            <table class="table">
                <thead>
                    <tr>
                        <th>Servicio</th>
                        <th>Cantidad</th>
                        <th>Precio</th>
                        <th>Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    ${ordenInfo.servicios.map(servicio => `
                        <tr>
                            <td>${servicio.nombre}</td>
                            <td>${servicio.cantidad}</td>
                            <td>${servicio.precio}</td>
                            <td>${servicio.subtotal}</td>
                        </tr>
                    `).join('')}
                </tbody>
                <tfoot>
                    <tr class="total-row">
                        <td colspan="3">Total:</td>
                        <td>${ordenInfo.total}</td>
                    </tr>
                </tfoot>
            </table>
        </div>

        ${ordenInfo.pago ? `
        <div class="info-section">
            <div class="info-title">Información del Pago</div>
            <div class="info-grid">
                <div class="info-item">
                    <span class="info-label">Referencia:</span> ${ordenInfo.pago.referencia}
                </div>
                <div class="info-item">
                    <span class="info-label">Estado:</span> ${ordenInfo.pago.estado}
                </div>
                <div class="info-item">
                    <span class="info-label">Método:</span> ${ordenInfo.pago.metodo}
                </div>
                <div class="info-item">
                    <span class="info-label">Monto:</span> ${ordenInfo.pago.monto}
                </div>
            </div>
        </div>
        ` : ''}

        <div class="footer">
            <p>Este documento fue generado automáticamente por el sistema de gestión de Barber Shop</p>
        </div>
    `;
}

// Función para extraer información de la orden
function extraerInformacionOrden() {
    const info = {
        numero: '',
        estado: '',
        cliente: '',
        fecha: '',
        barbero: '',
        total: '',
        servicios: [],
        cita: null,
        pago: null
    };

    // Extraer información básica
    const detailItems = document.querySelectorAll('.detail-item');
    detailItems.forEach(item => {
        const label = item.querySelector('label')?.textContent.toLowerCase();
        const value = item.querySelector('span')?.textContent;

        switch(label) {
            case 'nº orden':
                info.numero = value;
                break;
            case 'cliente':
                info.cliente = value;
                break;
            case 'fecha creación':
                info.fecha = value;
                break;
            case 'barbero':
                info.barbero = value;
                break;
            case 'total':
                info.total = value;
                break;
        }
    });

    // Extraer estado
    const estadoBadge = document.querySelector('.status-badge');
    if (estadoBadge) {
        info.estado = estadoBadge.textContent.trim();
    }

    // Extraer servicios
    const servicioRows = document.querySelectorAll('.servicio-row');
    servicioRows.forEach(row => {
        const celdas = row.querySelectorAll('td');
        if (celdas.length >= 4) {
            info.servicios.push({
                nombre: celdas[0].textContent.trim(),
                cantidad: celdas[1].textContent.trim(),
                precio: celdas[2].textContent.trim(),
                subtotal: celdas[3].textContent.trim()
            });
        }
    });

    // Extraer información de cita si existe
    const citaCard = document.querySelector('.cita-info-card');
    if (citaCard) {
        const citaDetails = citaCard.querySelectorAll('.detail-item');
        const citaInfo = {};

        citaDetails.forEach(item => {
            const label = item.querySelector('label')?.textContent.toLowerCase();
            const value = item.querySelector('span')?.textContent;

            if (label === 'fecha') citaInfo.fecha = value;
            if (label === 'hora') citaInfo.hora = value;
        });

        if (citaInfo.fecha && citaInfo.hora) {
            info.cita = citaInfo;
        }
    }

    // Extraer información de pago si existe
    const pagoCard = document.querySelector('.pago-info-card');
    if (pagoCard) {
        const pagoDetails = pagoCard.querySelectorAll('.detail-item');
        const pagoInfo = {};

        pagoDetails.forEach(item => {
            const label = item.querySelector('label')?.textContent.toLowerCase();
            const value = item.querySelector('span')?.textContent;

            switch(label) {
                case 'referencia':
                    pagoInfo.referencia = value;
                    break;
                case 'método':
                    pagoInfo.metodo = value;
                    break;
                case 'monto':
                    pagoInfo.monto = value;
                    break;
            }
        });

        const pagoBadge = pagoCard.querySelector('.payment-badge');
        if (pagoBadge) {
            pagoInfo.estado = pagoBadge.textContent.trim();
        }

        if (pagoInfo.referencia) {
            info.pago = pagoInfo;
        }
    }

    return info;
}

// Función para aplicar animaciones
function aplicarAnimaciones() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                entry.target.classList.add('fade-in-up');
            }
        });
    }, { threshold: 0.1 });

    const elementos = document.querySelectorAll('.orden-info-card, .cita-info-card, .servicios-card, .pago-info-card, .no-pago-card');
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
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        document.body.appendChild(tooltip);
    }

    tooltip.textContent = texto;
    tooltip.style.display = 'block';
    tooltip.style.left = e.pageX + 10 + 'px';
    tooltip.style.top = e.pageY - 30 + 'px';

    setTimeout(() => {
        tooltip.style.opacity = '1';
    }, 10);
}

// Función para ocultar tooltip
function ocultarTooltip() {
    const tooltip = document.getElementById('custom-tooltip');
    if (tooltip) {
        tooltip.style.opacity = '0';
        setTimeout(() => {
            tooltip.style.display = 'none';
        }, 300);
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
        max-width: 400px;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;

    const iconos = {
        'success': 'check-circle',
        'error': 'exclamation-circle',
        'warning': 'exclamation-triangle',
        'info': 'info-circle'
    };

    notificacion.innerHTML = `
        <i class="fas fa-${iconos[tipo] || 'info-circle'}"></i>
        ${mensaje}
        <button type="button" class="btn-close" onclick="cerrarNotificacion(this)" style="
            background: none;
            border: none;
            color: inherit;
            font-size: 1.2rem;
            cursor: pointer;
            margin-left: 1rem;
        ">&times;</button>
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

// Función para actualizar datos en tiempo real (placeholder)
function actualizarDatosEnTiempoReal() {
    // Implementar WebSockets o polling para actualizaciones
    console.log('Actualización en tiempo real no implementada');
}

// Manejo de errores globales
window.addEventListener('error', function(e) {
    console.error('Error en detalle de orden:', e.error);
    mostrarNotificacion('Ha ocurrido un error. Por favor, recarga la página.', 'error');
});

// Función para exportar funciones globales
window.cerrarModal = cerrarModal;
window.cerrarNotificacion = cerrarNotificacion;
window.imprimirDetalle = imprimirDetalle;

// Inicializar al cargar la página
window.addEventListener('load', function() {
    console.log('Detalle de orden cargado completamente');

    // Mostrar atajos de teclado en consola
    console.log('Atajos de teclado disponibles:');
    console.log('Ctrl+P: Imprimir detalle');
    console.log('Ctrl+S: Guardar cambios');
    console.log('Ctrl+B: Volver atrás');
    console.log('Escape: Cerrar modales');
});
