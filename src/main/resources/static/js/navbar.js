document.addEventListener('DOMContentLoaded', function() {
    // Efecto de navbar al hacer scroll
    const navbar = document.querySelector('.navbar-modern');

    if (navbar) {
        window.addEventListener('scroll', function() {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });

        // Inicialmente verificar la posición del scroll
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        }
    }

    // Inicializar selector de idiomas
    initLanguageSelector();

    // Manejar clics en enlaces del navbar para dispositivos móviles
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
        link.addEventListener('click', function() {
            const navbarCollapse = document.querySelector('.navbar-collapse');
            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = new bootstrap.Collapse(navbarCollapse);
                bsCollapse.hide();
            }
        });
    });

    // Manejar dropdowns en móvil
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
        const toggle = dropdown.querySelector('.dropdown-toggle');
        const menu = dropdown.querySelector('.dropdown-menu');

        if (toggle && menu) {
            toggle.addEventListener('click', function(e) {
                if (window.innerWidth <= 991) {
                    e.preventDefault();
                    menu.classList.toggle('show');
                }
            });
        }
    });

    // Cerrar dropdowns al hacer click fuera (solo en móvil)
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 991) {
            const navbar = document.querySelector('.navbar-modern');
            if (!navbar.contains(e.target)) {
                document.querySelectorAll('.dropdown-menu.show').forEach(menu => {
                    menu.classList.remove('show');
                });
            }
        }
    });

    // Actualizar contador del carrito al cargar la página
    actualizarContadorCarrito();

    // Marcar enlace activo basado en la URL actual
    setActiveNavLink();
});

// Función para inicializar el selector de idiomas (CORREGIDA)
function initLanguageSelector() {
    const languageOptions = document.querySelectorAll('.language-option');
    const currentLanguageSpan = document.getElementById('current-language');

    // Detectar idioma actual desde la URL
    const urlParams = new URLSearchParams(window.location.search);
    const currentLang = urlParams.get('lang') || 'es';

    // Configurar idioma inicial
    setCurrentLanguage(currentLang);

    // Manejar clics en opciones de idioma
    languageOptions.forEach(option => {
        option.addEventListener('click', function(e) {
            e.preventDefault();
            const selectedLang = this.getAttribute('data-lang');

            // Cambiar idioma de la aplicación
            changeApplicationLanguage(selectedLang);

            // Cerrar dropdown
            const dropdown = this.closest('.dropdown');
            if (dropdown) {
                const bsDropdown = bootstrap.Dropdown.getInstance(dropdown.querySelector('.dropdown-toggle'));
                if (bsDropdown) {
                    bsDropdown.hide();
                }
            }
        });
    });
}

// Función para establecer el idioma actual en la interfaz
function setCurrentLanguage(langCode) {
    const currentLanguageSpan = document.getElementById('current-language');
    const languageNames = {
        'es': 'ES',
        'en': 'EN',
        'pt': 'PT'
    };

    if (currentLanguageSpan) {
        currentLanguageSpan.textContent = languageNames[langCode] || 'ES';
    }

    // Marcar opción seleccionada
    document.querySelectorAll('.language-option').forEach(option => {
        const lang = option.getAttribute('data-lang');
        if (lang === langCode) {
            option.classList.add('active');
            option.style.backgroundColor = 'rgba(212, 175, 55, 0.2)';
        } else {
            option.classList.remove('active');
            option.style.backgroundColor = '';
        }
    });
}

// Función para cambiar el idioma de la aplicación (CORREGIDA)
function changeApplicationLanguage(langCode) {
    console.log('Cambiando idioma a:', langCode);

    // Construir nueva URL con parámetro de idioma
    const currentUrl = new URL(window.location);
    currentUrl.searchParams.set('lang', langCode);

    // Guardar selección en localStorage
    localStorage.setItem('selectedLanguage', langCode);

    // Redirigir con el parámetro de idioma
    window.location.href = currentUrl.toString();
}

// Función auxiliar para obtener el nombre completo del idioma
function getLanguageName(langCode) {
    const names = {
        'es': 'Español',
        'en': 'English',
        'pt': 'Português'
    };
    return names[langCode] || 'Español';
}

// Función para actualizar contador del carrito
function actualizarContadorCarrito() {
    // Verificar si el usuario está autenticado
    const cartCountElements = document.querySelectorAll('.cart-count');

    if (cartCountElements.length === 0) return;

    fetch('/carrito/api/cantidad')
        .then(response => {
            if (!response.ok) {
                if (response.status === 401 || response.status === 403) {
                    // Usuario no autenticado, mostrar 0
                    cartCountElements.forEach(element => {
                        element.textContent = '0';
                        element.style.display = 'none';
                    });
                    return;
                }
                throw new Error('Error al obtener cantidad');
            }
            return response.json();
        })
        .then(cantidad => {
            // Actualizar todos los contadores de carrito en la página
            cartCountElements.forEach(element => {
                element.textContent = cantidad || 0;

                // Mostrar/ocultar contador basado en la cantidad
                if (cantidad > 0) {
                    element.style.display = 'flex';
                    // Agregar animación al contador si hay productos
                    element.classList.add('animate__animated', 'animate__heartBeat');
                    setTimeout(() => {
                        element.classList.remove('animate__animated', 'animate__heartBeat');
                    }, 1000);
                } else {
                    element.style.display = 'none';
                }
            });
        })
        .catch(error => {
            console.error('Error al obtener cantidad del carrito:', error);
            // En caso de error, mostrar 0 en todos los contadores
            cartCountElements.forEach(element => {
                element.textContent = '0';
                element.style.display = 'none';
            });
        });
}

// Función para marcar enlace activo
function setActiveNavLink() {
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link');

    navLinks.forEach(link => {
        link.classList.remove('active');
        const href = link.getAttribute('href');

        if (href === currentPath ||
            (currentPath === '/' && href === '/') ||
            (currentPath.startsWith(href) && href !== '/' && href.length > 1)) {
            link.classList.add('active');
        }
    });
}

// Función global para mostrar alertas (puede ser usada desde otras páginas)
function mostrarAlerta(mensaje, tipo) {
    const alertasContainer = document.getElementById('alertas-container');

    if (!alertasContainer) {
        console.warn('No se encontró el contenedor de alertas');
        return;
    }

    const alertDiv = document.createElement('div');
    alertDiv.className = `alert custom-alert alert-${tipo} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        <i class="bi ${tipo === 'success' ? 'bi-check-circle-fill' : 'bi-exclamation-triangle-fill'} me-2"></i>
        <span>${mensaje}</span>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Insertar alerta en el contenedor
    alertasContainer.appendChild(alertDiv);

    // Configurar auto-cierre de la alerta
    setTimeout(() => {
        if (alertDiv.parentNode) {
            const bsAlert = new bootstrap.Alert(alertDiv);
            bsAlert.close();
        }
    }, 3000);
}
