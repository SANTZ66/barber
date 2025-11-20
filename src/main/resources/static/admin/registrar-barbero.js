/**
 * Gestión del formulario de registro de barberos
 * Incluye validación, upload de imágenes, y efectos de UI
 */

// ===== VARIABLES GLOBALES =====
let imageFile = null;
let isFormSubmitting = false;
let validationRules = {
    nombre: {
        required: true,
        minLength: 2,
        maxLength: 100,
        pattern: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/
    },
    correo: {
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    password: {
        required: true,
        minLength: 6,
        maxLength: 50
    },
    telefono: {
        required: false,
        pattern: /^[\+]?[0-9\s\-\(\)]{7,15}$/
    }
};

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    initializeForm();
    setupEventListeners();
    setupImageUpload();
    setupPasswordStrength();
    setupRealTimeValidation();
    setupFormSubmission();

    // Mostrar mensaje de bienvenida
    showWelcomeMessage();
});

// ===== INICIALIZACIÓN DEL FORMULARIO =====
function initializeForm() {
    console.log('🚀 Inicializando formulario de registro de barberos...');

    // Configurar tooltips
    initializeTooltips();

    // Configurar animaciones de entrada
    animateFormSections();

    // Configurar auto-guardado (opcional)
    setupAutoSave();

    // Verificar soporte del navegador
    checkBrowserSupport();
}

// ===== CONFIGURACIÓN DE EVENT LISTENERS =====
function setupEventListeners() {
    // Eventos del formulario
    const form = document.querySelector('.barbero-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
        form.addEventListener('input', handleFormInput);
        form.addEventListener('change', handleFormChange);
    }

    // Eventos de navegación
    window.addEventListener('beforeunload', handleBeforeUnload);

    // Eventos de teclado
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // Eventos de redimensionamiento
    window.addEventListener('resize', debounce(handleWindowResize, 250));
}

// ===== GESTIÓN DE UPLOAD DE IMÁGENES =====
function setupImageUpload() {
    const fileInput = document.getElementById('imagenPerfil');
    const imagePreview = document.getElementById('imagePreview');
    const removeButton = document.getElementById('removeImage');

    if (!fileInput || !imagePreview) return;

    // Evento de selección de archivo
    fileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        handleImageSelection(file);
    });

    // Evento de arrastrar y soltar
    imagePreview.addEventListener('dragover', function(e) {
        e.preventDefault();
        e.stopPropagation();
        imagePreview.classList.add('drag-over');
    });

    imagePreview.addEventListener('dragleave', function(e) {
        e.preventDefault();
        e.stopPropagation();
        imagePreview.classList.remove('drag-over');
    });

    imagePreview.addEventListener('drop', function(e) {
        e.preventDefault();
        e.stopPropagation();
        imagePreview.classList.remove('drag-over');

        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleImageSelection(files[0]);
        }
    });

    // Evento de clic en preview para seleccionar imagen
    imagePreview.addEventListener('click', function() {
        if (!imageFile) {
            fileInput.click();
        }
    });

    // Evento de remover imagen
    if (removeButton) {
        removeButton.addEventListener('click', function() {
            removeImage();
        });
    }
}

// ===== MANEJO DE SELECCIÓN DE IMAGEN =====
function handleImageSelection(file) {
    if (!file) return;

    // Validar tipo de archivo
    if (!isValidImageFile(file)) {
        showAlert('Por favor selecciona un archivo de imagen válido (JPG, PNG, GIF)', 'error');
        return;
    }

    // Validar tamaño de archivo (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
        showAlert('El archivo es demasiado grande. Máximo 5MB permitido', 'error');
        return;
    }

    // Mostrar indicador de carga
    showImageLoading();

    // Leer archivo
    const reader = new FileReader();
    reader.onload = function(e) {
        displayImagePreview(e.target.result);
        imageFile = file;
        updateFileInput(file);
        hideImageLoading();
    };

    reader.onerror = function() {
        showAlert('Error al leer el archivo de imagen', 'error');
        hideImageLoading();
    };

    reader.readAsDataURL(file);
}

// ===== VALIDACIÓN DE ARCHIVO DE IMAGEN =====
function isValidImageFile(file) {
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
    return validTypes.includes(file.type);
}

// ===== MOSTRAR PREVIEW DE IMAGEN =====
function displayImagePreview(imageSrc) {
    const imagePreview = document.getElementById('imagePreview');
    const removeButton = document.getElementById('removeImage');

    if (!imagePreview) return;

    // Crear elemento de imagen
    const img = document.createElement('img');
    img.src = imageSrc;
    img.alt = 'Vista previa de imagen';
    img.className = 'preview-image';

    // Limpiar contenido anterior
    imagePreview.innerHTML = '';
    imagePreview.appendChild(img);
    imagePreview.classList.add('has-image');

    // Mostrar botón de remover
    if (removeButton) {
        removeButton.style.display = 'flex';
    }

    // Animación de entrada
    img.style.opacity = '0';
    img.style.transform = 'scale(0.8)';

    setTimeout(() => {
        img.style.transition = 'all 0.3s ease';
        img.style.opacity = '1';
        img.style.transform = 'scale(1)';
    }, 50);
}

// ===== REMOVER IMAGEN =====
function removeImage() {
    const imagePreview = document.getElementById('imagePreview');
    const removeButton = document.getElementById('removeImage');
    const fileInput = document.getElementById('imagenPerfil');

    // Animación de salida
    const img = imagePreview.querySelector('.preview-image');
    if (img) {
        img.style.transition = 'all 0.3s ease';
        img.style.opacity = '0';
        img.style.transform = 'scale(0.8)';

        setTimeout(() => {
            // Restaurar placeholder
            imagePreview.innerHTML = `
                <div class="image-placeholder">
                    <i class="fas fa-user-circle"></i>
                    <span>Sin imagen</span>
                </div>
            `;
            imagePreview.classList.remove('has-image');

            // Ocultar botón de remover
            if (removeButton) {
                removeButton.style.display = 'none';
            }

            // Limpiar input y variable
            if (fileInput) {
                fileInput.value = '';
            }
            imageFile = null;
        }, 300);
    }
}

// ===== ACTUALIZAR INPUT DE ARCHIVO =====
function updateFileInput(file) {
    const fileInput = document.getElementById('imagenPerfil');
    if (!fileInput) return;

    // Crear nuevo DataTransfer para actualizar el input
    try {
        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        fileInput.files = dataTransfer.files;
    } catch (error) {
        console.warn('DataTransfer no soportado en este navegador');
    }
}

// ===== INDICADORES DE CARGA DE IMAGEN =====
function showImageLoading() {
    const imagePreview = document.getElementById('imagePreview');
    if (!imagePreview) return;

    imagePreview.innerHTML = `
        <div class="image-loading">
            <i class="fas fa-spinner fa-spin"></i>
            <span>Cargando imagen...</span>
        </div>
    `;
}

function hideImageLoading() {
    // La función displayImagePreview se encarga de limpiar el loading
}

// ===== CONFIGURACIÓN DE FORTALEZA DE CONTRASEÑA =====
function setupPasswordStrength() {
    const passwordInput = document.getElementById('password');
    const strengthIndicator = document.getElementById('passwordStrength');

    if (!passwordInput) return;

    passwordInput.addEventListener('input', function() {
        const password = this.value;
        const strength = calculatePasswordStrength(password);

        if (strengthIndicator) {
            updatePasswordStrengthUI(strength, strengthIndicator);
        }
    });
}

// ===== CALCULAR FORTALEZA DE CONTRASEÑA =====
function calculatePasswordStrength(password) {
    let score = 0;
    let feedback = [];

    // Longitud
    if (password.length >= 8) score += 25;
    else if (password.length >= 6) score += 15;
    else if (password.length > 0) feedback.push('Mínimo 6 caracteres');

    // Letras minúsculas
    if (/[a-z]/.test(password)) score += 15;
    else if (password.length > 0) feedback.push('Incluye letras minúsculas');

    // Letras mayúsculas
    if (/[A-Z]/.test(password)) score += 15;
    else if (password.length > 0) feedback.push('Incluye letras mayúsculas');

    // Números
    if (/\d/.test(password)) score += 15;
    else if (password.length > 0) feedback.push('Incluye números');

    // Caracteres especiales
    if (/[^a-zA-Z\d]/.test(password)) score += 15;
    else if (password.length > 0) feedback.push('Incluye símbolos');

    // Patrones comunes (penalización)
    if (/(.)\1{2,}/.test(password)) score -= 10; // Caracteres repetidos
    if (/123|abc|qwe/i.test(password)) score -= 15; // Secuencias comunes

    // Longitud extra
    if (password.length >= 12) score += 15;

    score = Math.max(0, Math.min(100, score));

    let level = 'weak';
    if (score >= 80) level = 'strong';
    else if (score >= 60) level = 'good';
    else if (score >= 40) level = 'fair';

    return { score, level, feedback };
}

// ===== ACTUALIZAR UI DE FORTALEZA DE CONTRASEÑA =====
function updatePasswordStrengthUI(strength, indicator) {
    if (!indicator) return;

    // Remover clases anteriores
    indicator.className = 'password-strength';

    // Agregar nueva clase
    if (strength.level !== 'weak') {
        indicator.classList.add(strength.level);
    }

    // Actualizar tooltip con feedback
    if (strength.feedback.length > 0) {
        indicator.title = 'Sugerencias: ' + strength.feedback.join(', ');
    } else {
        indicator.title = 'Contraseña segura';
    }
}

// ===== TOGGLE DE VISIBILIDAD DE CONTRASEÑA =====
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const passwordIcon = document.getElementById('passwordIcon');

    if (!passwordInput || !passwordIcon) return;

    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        passwordIcon.classList.remove('fa-eye');
        passwordIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        passwordIcon.classList.remove('fa-eye-slash');
        passwordIcon.classList.add('fa-eye');
    }

    // Mantener focus en el input
    passwordInput.focus();
}

// ===== VALIDACIÓN EN TIEMPO REAL =====
function setupRealTimeValidation() {
    const inputs = document.querySelectorAll('.form-control');

    inputs.forEach(input => {
        // Validación en tiempo real con debounce
        input.addEventListener('input', debounce(function() {
            validateField(this);
        }, 300));

        // Validación inmediata al perder focus
        input.addEventListener('blur', function() {
            validateField(this);
        });

        // Limpiar errores al enfocar
        input.addEventListener('focus', function() {
            clearFieldError(this);
        });
    });
}

// ===== VALIDAR CAMPO INDIVIDUAL =====
function validateField(field) {
    const fieldName = field.name || field.id;
    const value = field.value.trim();
    const rules = validationRules[fieldName];

    if (!rules) return true;

    const formGroup = field.closest('.form-group') || field.closest('.mb-3');
    let isValid = true;
    let errorMessage = '';

    // Validación requerido
    if (rules.required && !value) {
        isValid = false;
        errorMessage = 'Este campo es obligatorio';
    }

    // Validación de longitud mínima
    else if (rules.minLength && value.length < rules.minLength) {
        isValid = false;
        errorMessage = `Mínimo ${rules.minLength} caracteres`;
    }

    // Validación de longitud máxima
    else if (rules.maxLength && value.length > rules.maxLength) {
        isValid = false;
        errorMessage = `Máximo ${rules.maxLength} caracteres`;
    }

    // Validación de patrón
    else if (rules.pattern && value && !rules.pattern.test(value)) {
        isValid = false;
        errorMessage = getPatternErrorMessage(fieldName);
    }

    // Validación especial para correo (verificar disponibilidad)
    if (fieldName === 'correo' && isValid && value) {
        checkEmailAvailability(field, value);
    }

    // Actualizar UI
    updateFieldValidationUI(field, formGroup, isValid, errorMessage);

    return isValid;
}

// ===== MENSAJES DE ERROR PARA PATRONES =====
function getPatternErrorMessage(fieldName) {
    const messages = {
        nombre: 'Solo se permiten letras y espacios',
        correo: 'Formato de correo electrónico inválido',
        telefono: 'Formato de teléfono inválido'
    };

    return messages[fieldName] || 'Formato inválido';
}

// ===== VERIFICAR DISPONIBILIDAD DE CORREO =====
function checkEmailAvailability(field, email) {
    const formGroup = field.closest('.form-group') || field.closest('.mb-3');

    // Mostrar estado de verificación
    if (formGroup) {
        formGroup.classList.add('validating');
    }

    // Verificación con el servidor
    fetch('/admin/verificar-correo', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify({ correo: email })
    })
        .then(response => response.json())
        .then(data => {
            if (formGroup) {
                formGroup.classList.remove('validating');
            }

            if (!data.disponible) {
                updateFieldValidationUI(field, formGroup, false, 'Este correo ya está registrado');
            } else {
                updateFieldValidationUI(field, formGroup, true, '');
            }
        })
        .catch(error => {
            console.warn('Error verificando correo:', error);
            if (formGroup) {
                formGroup.classList.remove('validating');
            }
        });
}

// ===== ACTUALIZAR UI DE VALIDACIÓN =====
function updateFieldValidationUI(field, formGroup, isValid, errorMessage) {
    if (!formGroup) return;

    // Remover clases anteriores
    formGroup.classList.remove('has-error', 'has-success');
    field.classList.remove('is-invalid', 'is-valid');

    // Remover mensaje de error anterior
    const existingError = formGroup.querySelector('.invalid-feedback');
    if (existingError) {
        existingError.remove();
    }

    if (field.value.trim()) {
        if (isValid) {
            formGroup.classList.add('has-success');
            field.classList.add('is-valid');
        } else {
            formGroup.classList.add('has-error');
            field.classList.add('is-invalid');

            // Agregar mensaje de error
            if (errorMessage) {
                const errorDiv = document.createElement('div');
                errorDiv.className = 'invalid-feedback';
                errorDiv.textContent = errorMessage;
                field.parentNode.appendChild(errorDiv);
            }
        }
    }
}

// ===== LIMPIAR ERROR DE CAMPO =====
function clearFieldError(field) {
    const formGroup = field.closest('.form-group') || field.closest('.mb-3');
    if (!formGroup) return;

    formGroup.classList.remove('has-error');
    field.classList.remove('is-invalid');

    const errorDiv = formGroup.querySelector('.invalid-feedback');
    if (errorDiv) {
        errorDiv.remove();
    }
}

// ===== CONFIGURACIÓN DE ENVÍO DE FORMULARIO =====
function setupFormSubmission() {
    const form = document.querySelector('.barbero-form') || document.querySelector('form');
    if (!form) return;

    form.addEventListener('submit', handleFormSubmit);
}

// ===== MANEJO DE ENVÍO DE FORMULARIO =====
function handleFormSubmit(e) {
    e.preventDefault();

    if (isFormSubmitting) return;

    const form = e.target;

    // Validar todos los campos
    if (!validateAllFields(form)) {
        showAlert('Por favor corrige los errores en el formulario', 'error');
        scrollToFirstError();
        return;
    }

    // Mostrar estado de carga
    setFormSubmitting(true);

    // Preparar datos del formulario
    const formData = new FormData(form);

    // Agregar imagen si existe
    if (imageFile) {
        formData.set('imagenPerfil', imageFile);
    }

    // Enviar formulario
    submitForm(formData)
        .then(response => handleSubmitResponse(response))
        .catch(error => handleSubmitError(error))
        .finally(() => setFormSubmitting(false));
}

// ===== VALIDAR TODOS LOS CAMPOS =====
function validateAllFields(form) {
    const inputs = form.querySelectorAll('.form-control');
    let isValid = true;

    inputs.forEach(input => {
        if (!validateField(input)) {
            isValid = false;
        }
    });

    return isValid;
}

// ===== ENVIAR FORMULARIO =====
function submitForm(formData) {
    return fetch('/admin/registrar-barbero', {
        method: 'POST',
        body: formData,
        headers: {
            'X-Requested-With': 'XMLHttpRequest'
        }
    });
}

// ===== MANEJO DE RESPUESTA DE ENVÍO =====
function handleSubmitResponse(response) {
    if (response.ok) {
        showAlert('Barbero registrado exitosamente', 'success');
        clearAutoSavedData();

        // Redirigir después de un breve delay
        setTimeout(() => {
            window.location.href = '/admin/lista-barberos';
        }, 1500);
    } else {
        return response.text().then(text => {
            throw new Error(text || 'Error al registrar barbero');
        });
    }
}

// ===== MANEJO DE ERROR DE ENVÍO =====
function handleSubmitError(error) {
    console.error('Error al enviar formulario:', error);
    showAlert('Error al registrar barbero. Inténtalo nuevamente.', 'error');
}

// ===== ESTABLECER ESTADO DE ENVÍO =====
function setFormSubmitting(submitting) {
    isFormSubmitting = submitting;
    const submitButton = document.querySelector('.btn-submit') || document.querySelector('button[type="submit"]');
    const form = document.querySelector('.barbero-form') || document.querySelector('form');

    if (submitButton) {
        const btnText = submitButton.querySelector('.btn-text');
        const btnLoading = submitButton.querySelector('.btn-loading');

        if (submitting) {
            submitButton.disabled = true;
            submitButton.classList.add('loading');
            if (btnText) btnText.style.opacity = '0';
            if (btnLoading) btnLoading.style.display = 'block';

            // Si no hay elementos específicos, cambiar el texto
            if (!btnText && !btnLoading) {
                submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Registrando...';
            }
        } else {
            submitButton.disabled = false;
            submitButton.classList.remove('loading');
            if (btnText) btnText.style.opacity = '1';
            if (btnLoading) btnLoading.style.display = 'none';

            // Restaurar texto original
            if (!btnText && !btnLoading) {
                submitButton.innerHTML = '<i class="fas fa-user-plus me-2"></i>Registrar Barbero';
            }
        }
    }

    if (form) {
        if (submitting) {
            form.classList.add('form-loading');
        } else {
            form.classList.remove('form-loading');
        }
    }
}

// ===== SCROLL AL PRIMER ERROR =====
function scrollToFirstError() {
    const firstError = document.querySelector('.has-error .form-control');
    if (firstError) {
        firstError.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
        firstError.focus();
    }
}

// ===== MANEJO DE EVENTOS DE FORMULARIO =====
function handleFormInput(e) {
    // Marcar formulario como modificado
    markFormAsModified();
}

function handleFormChange(e) {
    // Guardar automáticamente (si está habilitado)
    if (window.autoSaveEnabled) {
        debounce(autoSaveForm, 2000)();
    }
}

// ===== MANEJO DE EVENTOS DE TECLADO =====
function handleKeyboardShortcuts(e) {
    // Ctrl/Cmd + Enter para enviar formulario
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const submitButton = document.querySelector('.btn-submit') || document.querySelector('button[type="submit"]');
        if (submitButton && !isFormSubmitting) {
            submitButton.click();
        }
    }

    // Escape para cancelar
    if (e.key === 'Escape') {
        const cancelButton = document.querySelector('.btn-cancel');
        if (cancelButton) {
            cancelButton.click();
        }
    }
}

// ===== MANEJO DE ANTES DE SALIR =====
function handleBeforeUnload(e) {
    if (isFormModified() && !isFormSubmitting) {
        e.preventDefault();
        e.returnValue = '¿Estás seguro de que quieres salir? Los cambios no guardados se perderán.';
        return e.returnValue;
    }
}

// ===== VERIFICAR SI EL FORMULARIO FUE MODIFICADO =====
function isFormModified() {
    return document.body.classList.contains('form-modified');
}

function markFormAsModified() {
    document.body.classList.add('form-modified');
}

// ===== AUTO-GUARDADO =====
function setupAutoSave() {
    // Configurar auto-guardado en localStorage
    const form = document.querySelector('.barbero-form') || document.querySelector('form');
    if (!form) return;

    // Cargar datos guardados
    loadAutoSavedData();

    // Configurar guardado automático
    window.autoSaveEnabled = true;
}

function autoSaveForm() {
    const formData = {};
    const inputs = document.querySelectorAll('.form-control');

    inputs.forEach(input => {
        if (input.type !== 'file' && input.value) {
            formData[input.name || input.id] = input.value;
        }
    });

    localStorage.setItem('barbero-form-draft', JSON.stringify(formData));
    console.log('📝 Formulario guardado automáticamente');
}

function loadAutoSavedData() {
    const savedData = localStorage.getItem('barbero-form-draft');
    if (!savedData) return;

    try {
        const data = JSON.parse(savedData);

        Object.keys(data).forEach(key => {
            const input = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
            if (input && input.type !== 'file') {
                input.value = data[key];
            }
        });

        console.log('📂 Datos del formulario restaurados');
    } catch (error) {
        console.warn('Error cargando datos guardados:', error);
    }
}

function clearAutoSavedData() {
    localStorage.removeItem('barbero-form-draft');
}

// ===== UTILIDADES =====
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

function showAlert(message, type = 'info') {
    // Remover alertas existentes
    const existingAlerts = document.querySelectorAll('.alert-custom');
    existingAlerts.forEach(alert => alert.remove());

    // Crear nueva alerta
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type === 'error' ? 'danger' : type} alert-custom alert-dismissible fade show`;
    alertDiv.innerHTML = `
        <div class="d-flex align-items-center">
            <i class="fas fa-${getAlertIcon(type)} me-2"></i>
            <span>${message}</span>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;

    // Insertar en la página
    const container = document.querySelector('.container-fluid') || document.querySelector('.container') || document.body;
    const firstChild = container.firstElementChild;

    if (firstChild) {
        container.insertBefore(alertDiv, firstChild);
    } else {
        container.appendChild(alertDiv);
    }

    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (alertDiv.parentNode) {
            alertDiv.remove();
        }
    }, 5000);

    // Scroll a la alerta
    alertDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function getAlertIcon(type) {
    const icons = {
        success: 'check-circle',
        error: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    };
    return icons[type] || 'info-circle';
}

// ===== ANIMACIONES =====
function animateFormSections() {
    const sections = document.querySelectorAll('.form-section, .card-body, .form-group');

    sections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';

        setTimeout(() => {
            section.style.transition = 'all 0.6s ease';
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
        }, index * 100);
    });
}

// ===== TOOLTIPS =====
function initializeTooltips() {
    // Inicializar tooltips de Bootstrap si están disponibles
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(function (tooltipTriggerEl) {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }
}

// ===== VERIFICACIÓN DE SOPORTE DEL NAVEGADOR =====
function checkBrowserSupport() {
    // Verificar soporte para File API
    if (!window.File || !window.FileReader || !window.FileList || !window.Blob) {
        console.warn('El navegador no soporta completamente File API');
        showAlert('Tu navegador tiene limitaciones. Algunas funciones pueden no estar disponibles.', 'warning');
    }

    // Verificar soporte para FormData
    if (!window.FormData) {
        console.warn('El navegador no soporta FormData');
    }
}

// ===== MANEJO DE REDIMENSIONAMIENTO =====
function handleWindowResize() {
    // Ajustar layout si es necesario
    const imagePreview = document.getElementById('imagePreview');
    if (imagePreview && window.innerWidth < 576) {
        // Ajustes para móviles
        imagePreview.style.width = '100px';
        imagePreview.style.height = '100px';
    } else if (imagePreview) {
        // Restaurar tamaño normal
        imagePreview.style.width = '';
        imagePreview.style.height = '';
    }
}

// ===== MENSAJE DE BIENVENIDA =====
function showWelcomeMessage() {
    console.log(`
    🎯 Formulario de Registro de Barberos
    =====================================