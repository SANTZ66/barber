document.addEventListener('DOMContentLoaded', function() {
    inicializarGestionClientes();
    configurarAnimaciones();
    configurarInteracciones();
    configurarEfectosVisuales();
    crearParticulasFlotantes();
});

// ===== INICIALIZACIÓN PRINCIPAL =====
function inicializarGestionClientes() {
    console.log('👥 Gestión de Clientes inicializada');

    // Configurar búsqueda y filtros
    configurarBusquedaYFiltros();

    // Configurar contadores animados
    configurarContadoresAnimados();

    // Configurar tooltips
    configurarTooltips();

    // Configurar efectos de hover
    configurarEfectosHover();

    // Auto-cerrar alertas
    configurarAutoCerrarAlertas();

    // Configurar modales
    configurarModalesAvanzados();

    // Configurar exportación
    configurarExportacion();
}

// ===== BÚSQUEDA Y FILTROS =====
function configurarBusquedaYFiltros() {
    const searchInput = document.getElementById('buscarCliente');
    const filtroEstado = document.getElementById('filtroEstado');
    const clearSearch = document.getElementById('clearSearch');
    const clienteFilas = document.querySelectorAll('.cliente-fila');

    let searchTimeout;

    // Configurar búsqueda con debounce
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            clearTimeout(searchTimeout);
            const value = this.value.trim();

            // Mostrar/ocultar botón de limpiar
            if (clearSearch) {
                clearSearch.style.display = value ? 'flex' : 'none';
            }

            // Efecto de typing
            this.style.borderColor = value ? 'var(--primary-gold)' : 'var(--border-color)';

            searchTimeout = setTimeout(() => {
                filtrarClientes();

                // Efecto visual en el input
                if (value) {
                    this.classList.add('glow-effect');
                    setTimeout(() => {
                        this.classList.remove('glow-effect');
                    }, 1000);
                }
            }, 300);
        });

        // Efecto de focus
        searchInput.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
            this.parentElement.style.boxShadow = '0 8px 25px rgba(212, 175, 55, 0.2)';
        });

        searchInput.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
            this.parentElement.style.boxShadow = 'none';
        });
    }

    // Configurar botón de limpiar búsqueda
    if (clearSearch) {
        clearSearch.addEventListener('click', function() {
            searchInput.value = '';
            this.style.display = 'none';
            searchInput.style.borderColor = 'var(--border-color)';
            filtrarClientes();

            // Efecto de limpieza
            crearEfectoLimpieza(searchInput);
        });
    }

    // Configurar filtro de estado
    if (filtroEstado) {
        filtroEstado.addEventListener('change', function() {
            filtrarClientes();

            // Efecto visual
            this.style.borderColor = 'var(--primary-gold)';
            setTimeout(() => {
                this.style.borderColor = 'var(--border-color)';
            }, 1000);
        });
    }

    function filtrarClientes() {
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const estadoFiltro = filtroEstado ? filtroEstado.value : 'todos';
        let clientesVisibles = 0;

        clienteFilas.forEach((fila, index) => {
            const searchData = fila.getAttribute('data-search').toLowerCase();
            const estado = fila.getAttribute('data-estado');

            const coincideBusqueda = !searchTerm || searchData.includes(searchTerm);
            const coincideEstado = estadoFiltro === 'todos' ||
                (estadoFiltro === 'activos' && estado === 'activo') ||
                (estadoFiltro === 'inactivos' && estado === 'inactivo');

            const esVisible = coincideBusqueda && coincideEstado;

            if (esVisible) {
                fila.style.display = '';
                fila.classList.remove('filtered-out');
                clientesVisibles++;

                // Animación de entrada escalonada
                setTimeout(() => {
                    fila.style.animation = `fadeInUp 0.5s ease-out both`;
                }, index * 50);

                // Resaltar términos de búsqueda
                if (searchTerm) {
                    resaltarTexto(fila, searchTerm);
                } else {
                    limpiarResaltado(fila);
                }
            } else {
                fila.style.display = 'none';
                fila.classList.add('filtered-out');
            }
        });

        // Mostrar/ocultar estado vacío
        mostrarEstadoVacio(clientesVisibles === 0);

        // Actualizar contador de resultados
        actualizarContadorResultados(clientesVisibles);
    }

    function resaltarTexto(elemento, termino) {
        const textNodes = obtenerNodosTexto(elemento);
        textNodes.forEach(node => {
            if (node.textContent.toLowerCase().includes(termino)) {
                const parent = node.parentNode;
                const html = node.textContent.replace(
                    new RegExp(`(${termino})`, 'gi'),
                    '<span class="search-highlight">$1</span>'
                );
                const wrapper = document.createElement('span');
                wrapper.innerHTML = html;
                parent.replaceChild(wrapper, node);
            }
        });
    }

    function limpiarResaltado(elemento) {
        const highlights = elemento.querySelectorAll('.search-highlight');
        highlights.forEach(highlight => {
            const parent = highlight.parentNode;
            parent.replaceChild(document.createTextNode(highlight.textContent), highlight);
            parent.normalize();
        });
    }

    function obtenerNodosTexto(elemento) {
        const textNodes = [];
        const walker = document.createTreeWalker(
            elemento,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );

        let node;
        while (node = walker.nextNode()) {
            if (node.textContent.trim()) {
                textNodes.push(node);
            }
        }
        return textNodes;
    }
}

function crearEfectoLimpieza(elemento) {
    const efecto = document.createElement('div');
    efecto.style.cssText = `
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        animation: limpiezaBarrido 0.8s ease-out;
        pointer-events: none;
        border-radius: 15px;
    `;

    elemento.parentElement.style.position = 'relative';
    elemento.parentElement.appendChild(efecto);

    // Crear animación si no existe
    if (!document.getElementById('limpieza-styles')) {
        const style = document.createElement('style');
        style.id = 'limpieza-styles';
        style.textContent = `
            @keyframes limpiezaBarrido {
                from { transform: translateX(-100%); }
                to { transform: translateX(100%); }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if (efecto.parentNode) {
            efecto.remove();
        }
    }, 800);
}

function mostrarEstadoVacio(mostrar) {
    const estadoVacio = document.getElementById('estadoVacio');
    const tablaContainer = document.getElementById('tablaContainer');

    if (estadoVacio && tablaContainer) {
        if (mostrar) {
            estadoVacio.style.display = 'block';
            tablaContainer.style.display = 'none';
            estadoVacio.style.animation = 'fadeInScale 0.5s ease-out';
        } else {
            estadoVacio.style.display = 'none';
            tablaContainer.style.display = 'block';
        }
    }
}

function actualizarContadorResultados(cantidad) {
    // Crear o actualizar contador de resultados
    let contador = document.getElementById('contadorResultados');
    if (!contador) {
        contador = document.createElement('div');
        contador.id = 'contadorResultados';
        contador.style.cssText = `
            position: absolute;
            top: -2.5rem;
            right: 0;
            color: var(--text-muted);
            font-size: 0.85rem;
            font-weight: 600;
        `;

        const tablaContainer = document.getElementById('tablaContainer');
        if (tablaContainer) {
            tablaContainer.style.position = 'relative';
            tablaContainer.appendChild(contador);
        }
    }

    contador.textContent = `${cantidad} cliente${cantidad !== 1 ? 's' : ''} encontrado${cantidad !== 1 ? 's' : ''}`;

    // Efecto de actualización
    contador.style.transform = 'scale(1.1)';
    contador.style.color = 'var(--primary-gold)';
    setTimeout(() => {
        contador.style.transform = 'scale(1)';
        contador.style.color = 'var(--text-muted)';
    }, 300);
}

// ===== CONTADORES ANIMADOS =====
function configurarContadoresAnimados() {
    const contadores = document.querySelectorAll('.stat-number');

    contadores.forEach(contador => {
        const valorFinal = parseInt(contador.textContent) || 0;
        animarContador(contador, 0, valorFinal, 2000);
    });
}

function animarContador(elemento, inicio, fin, duracion) {
    elemento.textContent = '0';

    const incremento = fin / (duracion / 16);
    let valorActual = inicio;

    const timer = setInterval(() => {
        valorActual += incremento;

        if (valorActual >= fin) {
            valorActual = fin;
            clearInterval(timer);

            // Efecto de celebración al completar
            elemento.classList.add('glow-effect');
            setTimeout(() => {
                elemento.classList.remove('glow-effect');
            }, 2000);
        }

        elemento.textContent = Math.floor(valorActual);
    }, 16);
}

// ===== TOOLTIPS PERSONALIZADOS =====
function configurarTooltips() {
    const elementosTooltip = document.querySelectorAll('[data-tooltip]');
    let tooltipActual = null;

    elementosTooltip.forEach(elemento => {
        elemento.addEventListener('mouseenter', function(e) {
            mostrarTooltip(e, this.getAttribute('data-tooltip'));
        });

        elemento.addEventListener('mouseleave', function() {
            ocultarTooltip();
        });

        elemento.addEventListener('mousemove', function(e) {
            actualizarPosicionTooltip(e);
        });
    });
}

function mostrarTooltip(evento, texto) {
    ocultarTooltip();

    const tooltip = document.createElement('div');
    tooltip.className = 'custom-tooltip';
    tooltip.textContent = texto;

    document.body.appendChild(tooltip);
    tooltipActual = tooltip;

    actualizarPosicionTooltip(evento);

    requestAnimationFrame(() => {
        tooltip.style.opacity = '1';
        tooltip.style.transform = 'translateY(0) scale(1)';
    });
}

function actualizarPosicionTooltip(evento) {
    if (!tooltipActual) return;

    const tooltip = tooltipActual;
    const rect = tooltip.getBoundingClientRect();

    let left = evento.clientX - rect.width / 2;
    let top = evento.clientY - rect.height - 10;

    if (left < 10) left = 10;
    if (left + rect.width > window.innerWidth - 10) {
        left = window.innerWidth - rect.width - 10;
    }
    if (top < 10) top = evento.clientY + 10;

    tooltip.style.left = left + 'px';
    tooltip.style.top = top + 'px';
}

function ocultarTooltip() {
    if (tooltipActual) {
        tooltipActual.style.opacity = '0';
        tooltipActual.style.transform = 'translateY(10px) scale(0.8)';

        setTimeout(() => {
            if (tooltipActual && tooltipActual.parentNode) {
                tooltipActual.remove();
            }
            tooltipActual = null;
        }, 300);
    }
}

// ===== EFECTOS DE HOVER AVANZADOS =====
function configurarEfectosHover() {
    // Efecto para tarjetas de estadísticas
    const statCards = document.querySelectorAll('.stat-card');
    statCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.05)';

            const icon = this.querySelector('.stat-icon');
            if (icon) {
                icon.style.transform = 'scale(1.2) rotate(10deg)';
            }
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';

            const icon = this.querySelector('.stat-icon');
            if (icon) {
                icon.style.transform = 'scale(1) rotate(0deg)';
            }
        });
    });

    // Efecto para filas de tabla
    const filasTabla = document.querySelectorAll('.table-row');
    filasTabla.forEach((fila, index) => {
        fila.addEventListener('mouseenter', function() {
            crearEfectoOnda(this);
        });
    });

    // Efecto para botones de acción
    const botonesAccion = document.querySelectorAll('.action-btn');
    botonesAccion.forEach(boton => {
        boton.addEventListener('click', function(e) {
            crearEfectoRipple(e, this);
        });
    });
}

// ===== EFECTO DE ONDA =====
function crearEfectoOnda(elemento) {
    const onda = document.createElement('div');
    onda.style.cssText = `
        position: absolute;
        top: 50%;
        left: 0;
        width: 4px;
        height: 4px;
        background: var(--primary-gold);
        border-radius: 50%;
        transform: translateY(-50%);
        animation: ondaExpansion 0.6s ease-out;
        pointer-events: none;
        z-index: 10;
    `;

    elemento.style.position = 'relative';
    elemento.appendChild(onda);

    // Crear animación de onda
    if (!document.getElementById('onda-styles')) {
        const style = document.createElement('style');
        style.id = 'onda-styles';
        style.textContent = `
            @keyframes ondaExpansion {
                0% {
                    width: 4px;
                    height: 4px;
                    opacity: 1;
                }
                100% {
                    width: 100%;
                    height: 2px;
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if (onda.parentNode) {
            onda.remove();
        }
    }, 600);
}

// ===== EFECTO RIPPLE =====
function crearEfectoRipple(evento, elemento) {
    const rect = elemento.getBoundingClientRect();
    const x = evento.clientX - rect.left;
    const y = evento.clientY - rect.top;

    const ripple = document.createElement('div');
    ripple.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        transform: scale(0);
        animation: rippleEffect 0.6s linear;
        left: ${x - 10}px;
        top: ${y - 10}px;
        width: 20px;
        height: 20px;
        pointer-events: none;
    `;

    elemento.style.position = 'relative';
    elemento.style.overflow = 'hidden';
    elemento.appendChild(ripple);

    // Crear animación si no existe
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes rippleEffect {
                to {
                    transform: scale(4);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }

    setTimeout(() => {
        if (ripple.parentNode) {
            ripple.remove();
        }
    }, 600);
}

// ===== EFECTOS VISUALES AVANZADOS =====
function configurarEfectosVisuales() {
    // Efecto de respiración para iconos
    const iconos = document.querySelectorAll('.card-icon, .stat-icon');
    iconos.forEach(icono => {
        setInterval(() => {
            icono.style.transform = 'scale(1.1)';
            setTimeout(() => {
                icono.style.transform = 'scale(1)';
            }, 1000);
        }, 4000 + Math.random() * 2000);
    });

    // Efecto de destello para badges
    const badges = document.querySelectorAll('.status-badge');
    badges.forEach(badge => {
        setInterval(() => {
            badge.style.boxShadow = '0 0 30px rgba(212, 175, 55, 0.6)';
            setTimeout(() => {
                badge.style.boxShadow = badge.classList.contains('status-active')
                    ? '0 0 20px rgba(40, 167, 69, 0.2)'
                    : '0 0 20px rgba(220, 53, 69, 0.2)';
            }, 500);
        }, 5000 + Math.random() * 3000);
    });

    // Efecto de typing para títulos
    const titulos = document.querySelectorAll('.page-title, .card-title');
    titulos.forEach(titulo => {
        configurarEfectoTyping(titulo);
    });
}

function configurarEfectoTyping(elemento) {
    const textoOriginal = elemento.textContent;
    elemento.textContent = '';

    let i = 0;
    const timer = setInterval(() => {
        elemento.textContent += textoOriginal.charAt(i);
        i++;

        if (i >= textoOriginal.length) {
            clearInterval(timer);

            // Efecto de brillo al completar
            elemento.style.textShadow = '0 0 20px var(--primary-gold)';
            setTimeout(() => {
                elemento.style.textShadow = 'none';
            }, 1000);
        }
    }, 100);
}

// ===== PARTÍCULAS FLOTANTES =====
function crearParticulasFlotantes() {
    const contenedorParticulas = document.createElement('div');
    contenedorParticulas.className = 'particle-container';
    document.body.appendChild(contenedorParticulas);

    function crearParticula() {
        const particula = document.createElement('div');
        particula.className = 'particle';

        const x = Math.random() * window.innerWidth;
        const tamaño = Math.random() * 4 + 2;
        const duracion = Math.random() * 3 + 5;
        const delay = Math.random() * 2;

        particula.style.cssText = `
            left: ${x}px;
            width: ${tamaño}px;
            height: ${tamaño}px;
            animation-duration: ${duracion}s;
            animation-delay: ${delay}s;
        `;

        contenedorParticulas.appendChild(particula);

        setTimeout(() => {
            if (particula.parentNode) {
                particula.remove();
            }
        }, (duracion + delay) * 1000);
    }

    // Crear partículas periódicamente
    setInterval(crearParticula, 1000);

    // Crear algunas partículas iniciales
    for (let i = 0; i < 5; i++) {
        setTimeout(crearParticula, i * 200);
    }
}

// ===== CONFIGURAR INTERACCIONES =====
function configurarInteracciones() {
    // Confirmación mejorada para formularios
    const formsAccion = document.querySelectorAll('form[action*="toggle-estado"]');
    formsAccion.forEach(form => {
        form.addEventListener('submit', function(e) {
            const boton = this.querySelector('button[type="submit"]');
            if (boton) {
                // Efecto de loading
                boton.classList.add('loading');
                boton.disabled = true;

                const textoOriginal = boton.innerHTML;
                boton.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

                // Simular procesamiento
                setTimeout(() => {
                    boton.classList.remove('loading');
                    boton.disabled = false;
                    boton.innerHTML = textoOriginal;
                }, 2000);
            }
        });
    });

    // Configurar efectos de scroll
    configurarEfectosScroll();

    // Configurar atajos de teclado
    configurarAtajosTeclado();
}

// ===== MODALES AVANZADOS =====
function configurarModalesAvanzados() {
    const modales = document.querySelectorAll('.modal');

    modales.forEach(modal => {
        modal.addEventListener('show.bs.modal', function() {
            // Efecto de entrada personalizado
            this.style.animation = 'modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)';

            // Crear efecto de partículas en el modal
            crearParticulasModal(this);

            // Enfocar primer elemento interactivo
            setTimeout(() => {
                const primerBoton = this.querySelector('.btn');
                if (primerBoton) {
                    primerBoton.focus();
                }
            }, 500);
        });

        modal.addEventListener('hide.bs.modal', function() {
            // Efecto de salida
            this.style.animation = 'modalSlideOut 0.3s ease-in';
        });

        // Cerrar con Escape
        modal.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                const closeBtn = this.querySelector('[data-bs-dismiss="modal"]');
                if (closeBtn) {
                    closeBtn.click();
                }
            }
        });
    });

    // Agregar animación de salida
    if (!document.getElementById('modal-exit-styles')) {
        const style = document.createElement('style');
        style.id = 'modal-exit-styles';
        style.textContent = `
            @keyframes modalSlideOut {
                from {
                    opacity: 1;
                    transform: translateY(0) scale(1);
                }
                to {
                    opacity: 0;
                    transform: translateY(-50px) scale(0.9);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

function crearParticulasModal(modal) {
    const contenido = modal.querySelector('.modal-content');
    if (!contenido) return;

    for (let i = 0; i < 12; i++) {
        setTimeout(() => {
            const particula = document.createElement('div');
            particula.style.cssText = `
                position: absolute;
                width: 6px;
                height: 6px;
                background: var(--primary-gold);
                border-radius: 50%;
                opacity: 0.7;
                pointer-events: none;
                z-index: 1000;
                animation: modalParticle 2s ease-out forwards;
            `;

            const x = Math.random() * contenido.offsetWidth;
            const y = Math.random() * contenido.offsetHeight;

            particula.style.left = x + 'px';
            particula.style.top = y + 'px';

            contenido.style.position = 'relative';
            contenido.appendChild(particula);

            setTimeout(() => {
                if (particula.parentNode) {
                    particula.remove();
                }
            }, 2000);
        }, i * 150);
    }

    // Crear animación para partículas del modal
    if (!document.getElementById('modal-particle-styles')) {
        const style = document.createElement('style');
        style.id = 'modal-particle-styles';
        style.textContent = `
            @keyframes modalParticle {
                0% {
                    transform: scale(0) rotate(0deg);
                    opacity: 0;
                }
                50% {
                    transform: scale(1) rotate(180deg);
                    opacity: 0.7;
                }
                100% {
                    transform: scale(0) rotate(360deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== EFECTOS DE SCROLL =====
function configurarEfectosScroll() {
    let ticking = false;

    function actualizarScroll() {
        const scrollY = window.pageYOffset;
        const elementos = document.querySelectorAll('.clientes-card, .control-panel, .stat-card');

        elementos.forEach((elemento, index) => {
            const rect = elemento.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight && rect.bottom > 0;

            if (isVisible) {
                const scrollProgress = (window.innerHeight - rect.top) / window.innerHeight;
                const transform = Math.max(0, (1 - scrollProgress) * 15);

                elemento.style.transform = `translateY(${transform}px)`;
                elemento.style.opacity = Math.min(1, scrollProgress + 0.4);
            }
        });

        ticking = false;
    }

    function requestTick() {
        if (!ticking) {
            requestAnimationFrame(actualizarScroll);
            ticking = true;
        }
    }

    window.addEventListener('scroll', requestTick);
    actualizarScroll();
}

// ===== AUTO-CERRAR ALERTAS =====
function configurarAutoCerrarAlertas() {
    const alertas = document.querySelectorAll('.alert-custom');

    alertas.forEach(alerta => {
        // Barra de progreso para el auto-cierre
        const barraProgreso = document.createElement('div');
        barraProgreso.style.cssText = `
            position: absolute;
            bottom: 0;
            left: 0;
            height: 3px;
            background: var(--primary-gold);
            animation: alertProgress 6s linear forwards;
        `;

        alerta.style.position = 'relative';
        alerta.appendChild(barraProgreso);

        // Auto-cerrar después de 6 segundos
        setTimeout(() => {
            if (alerta.parentNode) {
                alerta.style.animation = 'slideOutUp 0.5s ease-in forwards';
                setTimeout(() => {
                    alerta.remove();
                }, 500);
            }
        }, 6000);
    });

    // Crear animación para la barra de progreso
    if (!document.getElementById('alert-progress-styles')) {
        const style = document.createElement('style');
        style.id = 'alert-progress-styles';
        style.textContent = `
            @keyframes alertProgress {
                from { width: 100%; }
                to { width: 0%; }
            }
            
            @keyframes slideOutUp {
                from {
                    opacity: 1;
                    transform: translateY(0);
                }
                to {
                    opacity: 0;
                    transform: translateY(-100%);
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== EXPORTACIÓN DE DATOS =====
function configurarExportacion() {
    const exportarBtn = document.getElementById('exportarBtn');

    if (exportarBtn) {
        exportarBtn.addEventListener('click', function() {
            exportarDatosClientes();

            // Efecto visual
            this.style.transform = 'scale(0.95)';
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exportando...';

            setTimeout(() => {
                this.style.transform = 'scale(1)';
                this.innerHTML = '<i class="fas fa-download"></i> Exportar';
                mostrarNotificacion('Datos exportados exitosamente', 'success');
            }, 2000);
        });
    }
}

function exportarDatosClientes() {
    const clientes = [];
    const filasVisibles = document.querySelectorAll('.cliente-fila:not(.filtered-out)');

    filasVisibles.forEach(fila => {
        const celdas = fila.querySelectorAll('td');
        if (celdas.length >= 5) {
            clientes.push({
                id: celdas[0].textContent.trim(),
                nombre: celdas[1].querySelector('.client-name').textContent.trim(),
                correo: celdas[2].textContent.trim(),
                telefono: celdas[3].textContent.trim(),
                estado: celdas[4].textContent.trim()
            });
        }
    });

    // Crear CSV
    const headers = ['ID', 'Nombre', 'Correo', 'Teléfono', 'Estado'];
    const csvContent = [
        headers.join(','),
        ...clientes.map(cliente =>
            [cliente.id, `"${cliente.nombre}"`, cliente.correo, cliente.telefono, cliente.estado].join(',')
        )
    ].join('\n');

    // Descargar archivo
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `clientes_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// ===== ATAJOS DE TECLADO =====
function configurarAtajosTeclado() {
    document.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + F para enfocar búsqueda
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('buscarCliente');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }

        // Escape para limpiar búsqueda
        if (e.key === 'Escape') {
            const searchInput = document.getElementById('buscarCliente');
            const clearBtn = document.getElementById('clearSearch');
            if (searchInput && searchInput.value) {
                searchInput.value = '';
                if (clearBtn) {
                    clearBtn.style.display = 'none';
                }
                filtrarClientes();
            }
        }

        // Ctrl/Cmd + E para exportar
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            const exportBtn = document.getElementById('exportarBtn');
            if (exportBtn) {
                exportBtn.click();
            }
        }
    });
}

// ===== CONFIGURAR ANIMACIONES GENERALES =====
function configurarAnimaciones() {
    // Animación de carga de página
    document.body.style.opacity = '0';

    setTimeout(() => {
        document.body.style.transition = 'opacity 0.5s ease-in';
        document.body.style.opacity = '1';
    }, 100);

    // Observer para animaciones al hacer scroll
    const observerOpciones = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-visible');

                // Animaciones especiales para ciertos elementos
                if (entry.target.classList.contains('stat-number')) {
                    const valor = parseInt(entry.target.textContent);
                    if (valor > 0) {
                        animarContador(entry.target, 0, valor, 1500);
                    }
                }
            }
        });
    }, observerOpciones);

    // Observar todos los elementos animables
    const elementosAnimables = document.querySelectorAll(`
        .page-header,
        .control-panel,
        .clientes-card,
        .stat-card,
        .table-row,
        .action-btn,
        .status-badge,
        .stat-number
    `);

    elementosAnimables.forEach(elemento => {
        observer.observe(elemento);
    });
}

// ===== UTILIDADES ADICIONALES =====
function crearEfectoConfeti() {
    const colores = ['#D4AF37', '#FFD700', '#FFA500', '#FF6347'];

    for (let i = 0; i < 60; i++) {
        setTimeout(() => {
            const confeti = document.createElement('div');
            confeti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colores[Math.floor(Math.random() * colores.length)]};
                left: ${Math.random() * 100}vw;
                top: -10px;
                z-index: 9999;
                animation: confetiFall ${Math.random() * 3 + 2}s linear forwards;
                transform: rotate(${Math.random() * 360}deg);
                pointer-events: none;
            `;

            document.body.appendChild(confeti);

            setTimeout(() => {
                if (confeti.parentNode) {
                    confeti.remove();
                }
            }, 5000);
        }, i * 80);
    }

    // Crear animación de confeti
    if (!document.getElementById('confeti-styles')) {
        const style = document.createElement('style');
        style.id = 'confeti-styles';
        style.textContent = `
            @keyframes confetiFall {
                to {
                    transform: translateY(100vh) rotate(720deg);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== FUNCIONES DE UTILIDAD =====
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notificacion = document.createElement('div');
    notificacion.className = `notification ${tipo}`;
    notificacion.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${tipo === 'success' ? 'check-circle' : 'exclamation-triangle'}"></i>
            <span>${mensaje}</span>
        </div>
    `;

    notificacion.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--card-bg);
        color: var(--text-light);
        padding: 1rem 1.5rem;
        border-radius: 12px;
        border: 1px solid var(--${tipo === 'success' ? 'success-green' : 'danger-red'});
        z-index: 10000;
        animation: notificationSlideIn 0.5s ease-out;
        box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        max-width: 400px;
    `;

    document.body.appendChild(notificacion);

    setTimeout(() => {
        notificacion.style.animation = 'notificationSlideOut 0.5s ease-in forwards';
        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.remove();
            }
        }, 500);
    }, 4000);

    // Crear animaciones para notificaciones
    if (!document.getElementById('notification-styles')) {
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            @keyframes notificationSlideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes notificationSlideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
}

// ===== MANEJO DE ERRORES SILENCIOSO =====
window.addEventListener('error', function(e) {
    // Solo registrar en consola, NO mostrar notificaciones
    console.log('Debug - Error capturado:', e.error?.message || e.message);

    // NO ejecutar mostrarNotificacion
    // Solo logging silencioso
});

window.addEventListener('unhandledrejection', function(e) {
    // Prevenir errores de promesas sin mostrar alertas
    console.log('Debug - Promesa rechazada:', e.reason);
    e.preventDefault();
});


// ===== OPTIMIZACIÓN DE RENDIMIENTO =====
function optimizarRendimiento() {
    // Lazy loading para elementos pesados
    const elementosPesados = document.querySelectorAll('.modal, .particle-container');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Cargar contenido pesado solo cuando sea necesario
                entry.target.classList.add('loaded');
                observer.unobserve(entry.target);
            }
        });
    });

    elementosPesados.forEach(elemento => observer.observe(elemento));

    // Debounce para eventos de scroll
    let scrollTimer = null;
    window.addEventListener('scroll', () => {
        if (scrollTimer !== null) {
            clearTimeout(scrollTimer);
        }
        scrollTimer = setTimeout(() => {
            // Lógica de scroll optimizada
        }, 150);
    });
}

// ===== FUNCIONES GLOBALES =====
window.clientesUtils = {
    mostrarNotificacion,
    crearEfectoConfeti,
    animarContador,
    crearEfectoRipple,
    mostrarTooltip,
    ocultarTooltip,
    exportarDatosClientes
};

// Inicializar optimizaciones
optimizarRendimiento();

// ===== EASTER EGGS =====
let clickCount = 0;
document.addEventListener('click', function(e) {
    if (e.target.classList.contains('page-title')) {
        clickCount++;
        if (clickCount === 7) {
            crearEfectoConfeti();
            mostrarNotificacion('¡Has encontrado un easter egg! 🎉', 'success');
            clickCount = 0;
        }
    }
});

// ===== ACCESIBILIDAD MEJORADA =====
function mejorarAccesibilidad() {
    // Añadir roles ARIA
    const tabla = document.querySelector('.clientes-table');
    if (tabla) {
        tabla.setAttribute('role', 'table');
        tabla.setAttribute('aria-label', 'Lista de clientes registrados');
    }

    // Mejorar navegación por teclado
    const elementosInteractivos = document.querySelectorAll('button, input, select, [data-bs-toggle]');
    elementosInteractivos.forEach((elemento, index) => {
        elemento.setAttribute('tabindex', index + 1);
    });

    // Anuncios para lectores de pantalla
    const region = document.createElement('div');
    region.setAttribute('aria-live', 'polite');
    region.setAttribute('aria-atomic', 'true');
    region.style.cssText = 'position: absolute; left: -9999px; width: 1px; height: 1px; overflow: hidden;';
    document.body.appendChild(region);

    window.anunciarCambio = function(mensaje) {
        region.textContent = mensaje;
    };
}

// Inicializar mejoras de accesibilidad
mejorarAccesibilidad();

console.log('👥 Gestión de Clientes cargada con efectos avanzados y funcionalidades completas');
