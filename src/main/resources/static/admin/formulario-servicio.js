document.addEventListener('DOMContentLoaded', function() {
    inicializarFormulario();
    configurarSubidaImagen();
    configurarTabs();
    configurarValidacion();
    configurarVistaPrevia();
    detectarImagenExistente();
});

function inicializarFormulario() {
    console.log('Formulario de servicio inicializado');

    // Configurar formato de precio
    const precioInput = document.getElementById('precio');
    if (precioInput) {
        precioInput.addEventListener('input', formatearPrecio);
    }

    // Configurar duración
    const duracionInput = document.getElementById('duracionMinutos');
    if (duracionInput) {
        duracionInput.addEventListener('input', validarDuracion);
    }

    // Configurar URL de imagen
    const imagenUrlInput = document.getElementById('imagenUrl');
    if (imagenUrlInput) {
        imagenUrlInput.addEventListener('input', debounce(mostrarVistaPrevia, 500));
    }
}

function detectarImagenExistente() {
    // Al cargar la página, detectar si ya hay una imagen y mostrar el tab correcto
    const imagenUrl = document.getElementById('imagenUrl').value.trim();

    if (imagenUrl) {
        // Si hay URL, activar tab URL y mostrar vista previa
        activarTab('url');
        mostrarVistaPrevia();
    }
}

function configurarTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const tipoImagenInput = document.getElementById('tipoImagen');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.dataset.tab;
            activarTab(targetTab);
        });
    });
}

function activarTab(targetTab) {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');
    const tipoImagenInput = document.getElementById('tipoImagen');

    // Remover clase active de todos los tabs
    tabButtons.forEach(btn => btn.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));

    // Activar tab seleccionado
    document.querySelector(`[data-tab="${targetTab}"]`).classList.add('active');
    document.getElementById(`tab-${targetTab}`).classList.add('active');

    // Actualizar tipo de imagen
    tipoImagenInput.value = targetTab;

    // Limpiar campos del tab no activo
    if (targetTab === 'url') {
        document.getElementById('imagenArchivo').value = '';
        ocultarPreviewUpload();
    } else {
        document.getElementById('imagenUrl').value = '';
        ocultarVistaPrevia();
    }
}

function configurarSubidaImagen() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('imagenArchivo');
    const uploadPreview = document.getElementById('uploadPreview');
    const uploadContent = uploadArea.querySelector('.upload-content');
    const removeBtn = document.getElementById('removeImage');

    // Click en área de subida
    uploadArea.addEventListener('click', function(e) {
        if (e.target !== removeBtn && !removeBtn.contains(e.target)) {
            fileInput.click();
        }
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('dragover');

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    });

    // Selección de archivo
    fileInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });

    // Botón remover
    removeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        fileInput.value = '';
        ocultarPreviewUpload();
    });
}

function handleFileSelect(file) {
    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
        mostrarError('Por favor selecciona un archivo de imagen válido.');
        return;
    }

    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
        mostrarError('El archivo es demasiado grande. Máximo 5MB.');
        return;
    }

    // Mostrar preview
    const reader = new FileReader();
    reader.onload = function(e) {
        mostrarPreviewUpload(e.target.result, file.name);
    };
    reader.readAsDataURL(file);
}

function mostrarPreviewUpload(src, fileName) {
    const uploadArea = document.getElementById('uploadArea');
    const uploadContent = uploadArea.querySelector('.upload-content');
    const uploadPreview = document.getElementById('uploadPreview');
    const previewImage = document.getElementById('previewImage');
    const fileNameElement = document.getElementById('fileName');

    previewImage.src = src;
    fileNameElement.textContent = fileName;

    uploadContent.classList.add('d-none');
    uploadPreview.classList.remove('d-none');

    // Ocultar vista previa de URL si está visible
    ocultarVistaPrevia();
}

function ocultarPreviewUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const uploadContent = uploadArea.querySelector('.upload-content');
    const uploadPreview = document.getElementById('uploadPreview');

    uploadContent.classList.remove('d-none');
    uploadPreview.classList.add('d-none');
}

function mostrarVistaPrevia() {
    const imagenUrl = document.getElementById('imagenUrl').value.trim();
    const imagePreview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');

    if (imagenUrl && isValidUrl(imagenUrl)) {
        previewImg.src = imagenUrl;
        previewImg.onload = function() {
            imagePreview.style.display = 'block';
            // Ocultar preview de upload si está visible
            ocultarPreviewUpload();
        };
        previewImg.onerror = function() {
            ocultarVistaPrevia();
            mostrarError('No se pudo cargar la imagen desde la URL proporcionada.');
        };
    } else {
        ocultarVistaPrevia();
    }
}

function ocultarVistaPrevia() {
    const imagePreview = document.getElementById('imagePreview');
    imagePreview.style.display = 'none';
}

function isValidUrl(string) {
    try {
        new URL(string);
        return true;
    } catch (_) {
        return false;
    }
}

function formatearPrecio(e) {
    let value = e.target.value.replace(/\D/g, '');
    if (value) {
        value = parseInt(value).toLocaleString('es-CO');
        // Solo mostrar formato visual, mantener valor numérico
        const numericValue = value.replace(/\./g, '');
        e.target.dataset.valor = numericValue;
    }
}

function validarDuracion(e) {
    const valor = parseInt(e.target.value);
    const feedback = e.target.parentNode.querySelector('.invalid-feedback');

    if (valor < 1 || valor > 480) {
        e.target.classList.add('is-invalid');
        if (feedback) {
            feedback.textContent = 'La duración debe ser entre 1 y 480 minutos (8 horas)';
        }
    } else {
        e.target.classList.remove('is-invalid');
        e.target.classList.add('is-valid');
    }
}

function configurarValidacion() {
    const form = document.getElementById('formularioServicio');
    const btnGuardar = document.getElementById('btnGuardar');

    form.addEventListener('submit', function(e) {
        if (!validarFormulario()) {
            e.preventDefault();
            return false;
        }

        // Mostrar estado de carga
        btnGuardar.classList.add('loading');
        btnGuardar.disabled = true;

        const originalText = btnGuardar.innerHTML;
        btnGuardar.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';

        // Restaurar estado si hay error (el formulario no se envía)
        setTimeout(() => {
            if (btnGuardar.disabled) {
                btnGuardar.classList.remove('loading');
                btnGuardar.disabled = false;
                btnGuardar.innerHTML = originalText;
            }
        }, 10000);
    });

    // Validación en tiempo real
    const campos = form.querySelectorAll('input[required], select[required], textarea[required]');
    campos.forEach(campo => {
        campo.addEventListener('blur', function() {
            validarCampo(this);
        });

        campo.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
                validarCampo(this);
            }
        });
    });
}

function validarFormulario() {
    const form = document.getElementById('formularioServicio');
    const campos = form.querySelectorAll('input[required], select[required]');
    let valido = true;

    campos.forEach(campo => {
        if (!validarCampo(campo)) {
            valido = false;
        }
    });

    // Validar que al menos una opción de imagen esté seleccionada
    const tipoImagen = document.getElementById('tipoImagen').value;
    const imagenUrl = document.getElementById('imagenUrl').value.trim();
    const imagenArchivo = document.getElementById('imagenArchivo').files.length > 0;

    if (tipoImagen === 'url' && !imagenUrl) {
        mostrarError('Por favor proporciona una URL de imagen válida.');
        valido = false;
    } else if (tipoImagen === 'archivo' && !imagenArchivo) {
        mostrarError('Por favor selecciona un archivo de imagen.');
        valido = false;
    }

    if (!imagenUrl && !imagenArchivo) {
        mostrarError('Por favor proporciona una imagen para el servicio (URL o archivo).');
        valido = false;
    }

    return valido;
}

function validarCampo(campo) {
    const valor = campo.value.trim();
    let valido = true;

    // Validación básica de requerido
    if (campo.hasAttribute('required') && !valor) {
        campo.classList.add('is-invalid');
        campo.classList.remove('is-valid');
        valido = false;
    } else {
        // Validaciones específicas
        switch (campo.type) {
            case 'email':
                valido = validarEmail(valor);
                break;
            case 'url':
                if (valor && !isValidUrl(valor)) {
                    valido = false;
                }
                break;
            case 'number':
                const min = parseFloat(campo.getAttribute('min'));
                const max = parseFloat(campo.getAttribute('max'));
                const numValue = parseFloat(valor);

                if (isNaN(numValue) || (min !== null && numValue < min) || (max !== null && numValue > max)) {
                    valido = false;
                }
                break;
        }

        if (valido) {
            campo.classList.remove('is-invalid');
            campo.classList.add('is-valid');
        } else {
            campo.classList.add('is-invalid');
            campo.classList.remove('is-valid');
        }
    }

    return valido;
}

function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

function mostrarError(mensaje) {
    // Crear o actualizar alerta de error
    let alerta = document.querySelector('.alert-error-custom');

    if (!alerta) {
        alerta = document.createElement('div');
        alerta.className = 'alert alert-danger alert-error-custom alert-dismissible fade show';
        alerta.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            z-index: 1050;
            max-width: 400px;
            border-radius: 12px;
            border: none;
            background: rgba(220, 53, 69, 0.95);
            color: white;
            box-shadow: 0 8px 25px rgba(220, 53, 69, 0.3);
        `;

        alerta.innerHTML = `
            <div style="display: flex; align-items: center; gap: 1rem;">
                <i class="fas fa-exclamation-circle"></i>
                <span class="mensaje-texto">${mensaje}</span>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
            </div>
        `;

        document.body.appendChild(alerta);
    } else {
        alerta.querySelector('.mensaje-texto').textContent = mensaje;
    }

    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        if (alerta && alerta.parentNode) {
            alerta.remove();
        }
    }, 5000);
}

function mostrarExito(mensaje) {
    // Crear alerta de éxito
    const alerta = document.createElement('div');
    alerta.className = 'alert alert-success alert-dismissible fade show';
    alerta.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        z-index: 1050;
        max-width: 400px;
        border-radius: 12px;
        border: none;
        background: rgba(25, 135, 84, 0.95);
        color: white;
        box-shadow: 0 8px 25px rgba(25, 135, 84, 0.3);
    `;

    alerta.innerHTML = `
        <div style="display: flex; align-items: center; gap: 1rem;">
            <i class="fas fa-check-circle"></i>
            <span>${mensaje}</span>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="alert"></button>
        </div>
    `;

    document.body.appendChild(alerta);

    // Auto-ocultar después de 3 segundos
    setTimeout(() => {
        if (alerta && alerta.parentNode) {
            alerta.remove();
        }
    }, 3000);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Configurar vista previa inicial
function configurarVistaPrevia() {
    const imagenUrlInput = document.getElementById('imagenUrl');

    // Si hay una URL al cargar la página, mostrar vista previa
    if (imagenUrlInput.value.trim()) {
        mostrarVistaPrevia();
    }
}

// Función para limpiar formulario (útil para testing)
function limpiarFormulario() {
    const form = document.getElementById('formularioServicio');
    form.reset();

    // Limpiar validaciones
    const campos = form.querySelectorAll('.form-control, .form-select');
    campos.forEach(campo => {
        campo.classList.remove('is-valid', 'is-invalid');
    });

    // Ocultar vistas previas
    ocultarVistaPrevia();
    ocultarPreviewUpload();

    // Activar tab URL por defecto
    activarTab('url');
}

// Función para validar antes de envío
function validarAntesDeEnvio() {
    const tipoImagen = document.getElementById('tipoImagen').value;
    const imagenUrl = document.getElementById('imagenUrl').value.trim();
    const imagenArchivo = document.getElementById('imagenArchivo').files.length > 0;

    console.log('Validando formulario:', {
        tipoImagen,
        imagenUrl,
        imagenArchivo,
        urlValida: isValidUrl(imagenUrl)
    });

    return validarFormulario();
}

// Funciones globales
window.mostrarError = mostrarError;
window.mostrarExito = mostrarExito;
window.validarFormulario = validarFormulario;
window.limpiarFormulario = limpiarFormulario;
window.validarAntesDeEnvio = validarAntesDeEnvio;
