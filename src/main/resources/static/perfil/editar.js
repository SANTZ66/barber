// ===== EDITAR.JS - VALIDACIONES Y FUNCIONALIDADES =====
console.log('🎨 Editar perfil iniciado - Validaciones completas');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM cargado, aplicando funcionalidades...');

    // Funcionalidades principales
    setupFormValidation();
    setupVisualEnhancements();
    autoHideAlerts();
    setupPhoneFormatting();

    console.log('✅ Todas las funcionalidades aplicadas');
});

// ===== VALIDACIONES DEL FORMULARIO =====
function setupFormValidation() {
    const form = document.getElementById('formEditarPerfil');
    const nombreInput = document.getElementById('nombre');
    const telefonoInput = document.getElementById('telefono');
    const guardarBtn = document.getElementById('guardarBtn');

    if (!form || !nombreInput || !telefonoInput || !guardarBtn) {
        console.log('❌ Algunos elementos del formulario no encontrados');
        return;
    }

    console.log('🔍 Configurando validaciones del perfil...');

    // Validación en tiempo real
    nombreInput.addEventListener('input', function() {
        validateNombre(this);
        updateSubmitButton();
    });

    telefonoInput.addEventListener('input', function() {
        validateTelefono(this);
        updateSubmitButton();
    });

    // Validación inicial
    setTimeout(() => {
        validateNombre(nombreInput);
        validateTelefono(telefonoInput);
        updateSubmitButton();
    }, 100);

    // Validación al enviar
    form.addEventListener('submit', function(e) {
        console.log('📤 Formulario enviándose...');

        const nombreValid = validateNombre(nombreInput);
        const telefonoValid = validateTelefono(telefonoInput);

        if (!nombreValid || !telefonoValid) {
            console.log('⚠️ Validaciones fallaron, previniendo envío');
            e.preventDefault();
            return false;
        }

        showLoadingState();
    });

    // Función para actualizar el estado del botón
    function updateSubmitButton() {
        const nombreValid = isNombreValid(nombreInput.value);
        const telefonoValid = isTelefonoValid(telefonoInput.value);

        if (nombreValid && telefonoValid) {
            guardarBtn.classList.remove('btn-disabled');
            guardarBtn.classList.add('btn-ready');
            guardarBtn.disabled = false;
        } else {
            guardarBtn.classList.remove('btn-ready');
            guardarBtn.classList.add('btn-disabled');
            guardarBtn.disabled = true;
        }
    }

    console.log('✅ Validaciones del perfil configuradas');
}

// ===== VALIDACIÓN DE NOMBRE (CON VALIDACIONES DEL REGISTRO) =====
function validateNombre(input) {
    const nombre = input.value.trim();

    clearValidationState(input);

    if (nombre === '') {
        setInvalidState(input, '❌ El nombre es obligatorio');
        return false;
    }

    // ✅ VALIDACIÓN: Mínimo 3 caracteres
    if (nombre.length < 3) {
        setInvalidState(input, '❌ El nombre debe tener al menos 3 caracteres');
        return false;
    }

    // ✅ VALIDACIÓN: Máximo 100 caracteres
    if (nombre.length > 100) {
        setInvalidState(input, '❌ El nombre no puede exceder 100 caracteres');
        return false;
    }

    // ✅ VALIDACIÓN: Solo letras, espacios, tildes y caracteres especiales permitidos
    if (!isNombreFormatValid(nombre)) {
        setInvalidState(input, '❌ Solo se permiten letras, espacios, tildes y apostrofes');
        return false;
    }

    // ✅ VALIDACIÓN: Mínimo 2 palabras (como en el registro)
    if (!hasMinimumWords(nombre)) {
        setInvalidState(input, '❌ Debes ingresar al menos nombre y apellido (2 palabras)');
        return false;
    }

    // ✅ VALIDACIÓN: No caracteres especiales no permitidos
    if (hasInvalidCharacters(nombre)) {
        setInvalidState(input, '❌ No se permiten números ni caracteres especiales como @, #, $, etc.');
        return false;
    }

    // ✅ VALIDACIÓN: No espacios múltiples
    if (hasMultipleSpaces(nombre)) {
        setInvalidState(input, '❌ No se permiten espacios múltiples consecutivos');
        return false;
    }

    // Si pasa todas las validaciones
    setValidState(input, '✅ Nombre válido');
    return true;
}

// ===== VALIDACIÓN DE TELÉFONO =====
function validateTelefono(input) {
    const telefono = input.value.trim();

    clearValidationState(input);

    if (telefono === '') {
        // Teléfono es opcional, pero si se ingresa debe ser válido
        return true;
    }

    // Validar formato y longitud
    if (!isTelefonoValid(telefono)) {
        setInvalidState(input, '❌ Ingresa un teléfono válido (10 dígitos, ej: 300 123 4567)');
        return false;
    }

    // Validar que empiece con 3 (celular colombiano)
    const numeroLimpio = telefono.replace(/[\s\-\(\)]/g, '');
    if (!numeroLimpio.startsWith('3')) {
        setInvalidState(input, '❌ Los números de celular deben empezar con 3');
        return false;
    }

    setValidState(input, '✅ Teléfono válido');
    return true;
}

// ===== FUNCIONES DE VALIDACIÓN ESPECÍFICAS =====

// ✅ Validar formato básico del nombre
function isNombreFormatValid(nombre) {
    // Permitir solo letras (incluye tildes), espacios, apostrofes y guiones
    const nombreRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s'\-]+$/;
    return nombreRegex.test(nombre);
}

// ✅ Validar mínimo 2 palabras
function hasMinimumWords(nombre) {
    const palabras = nombre.trim().split(/\s+/).filter(palabra => palabra.length > 0);
    return palabras.length >= 2;
}

// ✅ Validar que no tenga caracteres especiales no permitidos
function hasInvalidCharacters(nombre) {
    // Detectar números y caracteres especiales no permitidos
    const invalidCharsRegex = /[0-9@#$%^&*()_+=\[\]{}|\\:";'<>?,./`~!]/;
    return invalidCharsRegex.test(nombre);
}

// ✅ Validar que no tenga espacios múltiples
function hasMultipleSpaces(nombre) {
    return /\s{2,}/.test(nombre);
}

// ✅ Validación general del nombre (función principal)
function isNombreValid(nombre) {
    const nombreTrimmed = nombre.trim();

    return nombreTrimmed.length >= 3 &&
        nombreTrimmed.length <= 100 &&
        isNombreFormatValid(nombreTrimmed) &&
        hasMinimumWords(nombreTrimmed) &&
        !hasInvalidCharacters(nombreTrimmed) &&
        !hasMultipleSpaces(nombreTrimmed);
}

// ✅ Validación del teléfono
function isTelefonoValid(telefono) {
    if (telefono === '') return true; // Opcional

    // Remover espacios, guiones y paréntesis para validar solo números
    const numeroLimpio = telefono.replace(/[\s\-\(\)]/g, '');

    // Validar que tenga exactamente 10 dígitos y empiece con 3
    const telefonoRegex = /^3\d{9}$/;
    return telefonoRegex.test(numeroLimpio);
}

// ===== ESTADOS VISUALES DE VALIDACIÓN =====
function setValidState(input, message) {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');

    const feedback = getOrCreateFeedback(input, 'valid-feedback');
    feedback.textContent = message;
    feedback.style.display = 'block';
}

function setInvalidState(input, message) {
    input.classList.remove('is-valid');
    input.classList.add('is-invalid');

    const feedback = getOrCreateFeedback(input, 'invalid-feedback');
    feedback.textContent = message;
    feedback.style.display = 'block';
}

function clearValidationState(input) {
    input.classList.remove('is-valid', 'is-invalid');

    const validFeedback = input.parentNode.querySelector('.valid-feedback');
    const invalidFeedback = input.parentNode.querySelector('.invalid-feedback');

    if (validFeedback) validFeedback.style.display = 'none';
    if (invalidFeedback) invalidFeedback.style.display = 'none';
}

function getOrCreateFeedback(input, className) {
    // Buscar en el contenedor padre más cercano
    let container = input.closest('.input-wrapper');

    let feedback = container.querySelector(`.${className}`);

    if (!feedback) {
        feedback = document.createElement('div');
        feedback.className = className;
        feedback.style.fontSize = '0.875rem';
        feedback.style.marginTop = '0.25rem';
        container.appendChild(feedback);
    }

    return feedback;
}

// ===== FORMATEO Y LIMPIEZA AUTOMÁTICA =====
function setupPhoneFormatting() {
    const telefonoInput = document.getElementById('telefono');

    if (!telefonoInput) return;

    telefonoInput.addEventListener('input', function() {
        let valor = this.value.replace(/\D/g, ''); // Solo números

        // Limitar a 10 dígitos
        if (valor.length > 10) {
            valor = valor.substring(0, 10);
        }

        // Formatear como XXX XXX XXXX
        if (valor.length >= 6) {
            valor = valor.substring(0, 3) + ' ' + valor.substring(3, 6) + ' ' + valor.substring(6, 10);
        } else if (valor.length >= 3) {
            valor = valor.substring(0, 3) + ' ' + valor.substring(3);
        }

        this.value = valor;
    });

    console.log('✅ Formateo de teléfono configurado');
}

// ===== MEJORAS VISUALES =====
function setupVisualEnhancements() {
    const form = document.getElementById('formEditarPerfil');

    if (!form) return;

    // Efectos de focus en inputs
    const inputs = form.querySelectorAll('input:not([readonly])');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            const wrapper = this.closest('.input-wrapper');
            if (wrapper) {
                wrapper.classList.add('input-focused');
            }
        });

        input.addEventListener('blur', function() {
            const wrapper = this.closest('.input-wrapper');
            if (wrapper) {
                wrapper.classList.remove('input-focused');
            }
        });
    });

    // ✅ CAPITALIZAR Y LIMPIAR NOMBRE AUTOMÁTICAMENTE
    const nombreInput = document.getElementById('nombre');
    if (nombreInput) {
        nombreInput.addEventListener('input', function() {
            const cursorPos = this.selectionStart;
            let valor = this.value;

            // Remover caracteres no permitidos automáticamente
            valor = valor.replace(/[0-9@#$%^&*()_+=\[\]{}|\\:";'<>?,./`~!]/g, '');

            // Remover espacios múltiples
            valor = valor.replace(/\s{2,}/g, ' ');

            // Capitalizar primera letra de cada palabra
            const valorCapitalizado = valor.replace(/\b\w/g, l => l.toUpperCase());

            if (this.value !== valorCapitalizado) {
                this.value = valorCapitalizado;
                // Mantener posición del cursor
                const newCursorPos = Math.min(cursorPos, valorCapitalizado.length);
                this.setSelectionRange(newCursorPos, newCursorPos);
            }
        });

        // Validar al perder el foco
        nombreInput.addEventListener('blur', function() {
            // Limpiar espacios al inicio y final
            this.value = this.value.trim();
            validateNombre(this);
        });
    }

    // Animación del avatar
    const avatar = document.querySelector('.avatar-circle');
    if (avatar) {
        avatar.addEventListener('mouseenter', function() {
            this.style.transform = 'scale(1.1) rotate(5deg)';
        });

        avatar.addEventListener('mouseleave', function() {
            this.style.transform = 'scale(1) rotate(0deg)';
        });
    }

    // Efectos en tarjetas
    const cards = document.querySelectorAll('.perfil-card, .security-card');
    cards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-5px)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0)';
        });
    });

    console.log('✅ Mejoras visuales aplicadas');
}

function showLoadingState() {
    const guardarBtn = document.getElementById('guardarBtn');
    const btnText = guardarBtn.querySelector('.btn-text');
    const btnSpinner = guardarBtn.querySelector('.btn-spinner');

    if (btnText && btnSpinner) {
        btnText.style.display = 'none';
        btnSpinner.style.display = 'inline-flex';
        guardarBtn.disabled = true;
        guardarBtn.classList.remove('btn-ready');
        guardarBtn.classList.add('btn-disabled');
    }
}

// ===== AUTO-OCULTAR ALERTAS =====
function autoHideAlerts() {
    const alerts = document.querySelectorAll('.alert');
    alerts.forEach(alert => {
        setTimeout(() => {
            if (alert && alert.parentNode) {
                try {
                    const bsAlert = new bootstrap.Alert(alert);
                    bsAlert.close();
                } catch (e) {
                    console.log('Alert ya cerrada o no disponible');
                }
            }
        }, 6000); // 6 segundos
    });
}

// ===== CONFIRMACIÓN DE CAMBIOS =====
function setupChangeConfirmation() {
    const form = document.getElementById('formEditarPerfil');
    const inputs = form.querySelectorAll('input:not([type="hidden"]):not([readonly])');
    let initialValues = {};
    let hasChanges = false;

    // Guardar valores iniciales
    inputs.forEach(input => {
        initialValues[input.id] = input.value;
    });

    // Detectar cambios
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            hasChanges = Array.from(inputs).some(inp =>
                inp.value !== initialValues[inp.id]
            );

            updateChangeIndicator(hasChanges);
        });
    });

    // Confirmar antes de salir si hay cambios
    window.addEventListener('beforeunload', function(e) {
        if (hasChanges) {
            e.preventDefault();
            e.returnValue = '¿Estás seguro de que quieres salir? Los cambios no guardados se perderán.';
        }
    });

    // Remover confirmación al enviar
    form.addEventListener('submit', function() {
        hasChanges = false;
    });
}

function updateChangeIndicator(hasChanges) {
    const guardarBtn = document.getElementById('guardarBtn');

    if (hasChanges) {
        guardarBtn.classList.add('has-changes');
        if (!guardarBtn.querySelector('.change-indicator')) {
            const indicator = document.createElement('span');
            indicator.className = 'change-indicator';
            indicator.innerHTML = '<i class="fas fa-circle"></i>';
            guardarBtn.appendChild(indicator);
        }
    } else {
        guardarBtn.classList.remove('has-changes');
        const indicator = guardarBtn.querySelector('.change-indicator');
        if (indicator) {
            indicator.remove();
        }
    }
}

// ===== VALIDACIÓN DE SEGURIDAD =====
function setupSecurityValidation() {
    // Verificar si el usuario ha cambiado su contraseña recientemente
    const lastPasswordChange = localStorage.getItem('lastPasswordChange');
    const now = new Date().getTime();
    const threeMonths = 90 * 24 * 60 * 60 * 1000; // 90 días en milisegundos

    if (lastPasswordChange && (now - parseInt(lastPasswordChange)) > threeMonths) {
        showPasswordReminder();
    }
}

function showPasswordReminder() {
    const securityCard = document.querySelector('.security-card');
    if (securityCard) {
        securityCard.classList.add('security-warning');

        const reminder = document.createElement('div');
        reminder.className = 'password-reminder';
        reminder.innerHTML = `
            <div class="reminder-content">
                <i class="fas fa-exclamation-triangle"></i>
                <span>Se recomienda cambiar tu contraseña. Han pasado más de 3 meses desde el último cambio.</span>
            </div>
        `;

        securityCard.insertBefore(reminder, securityCard.firstChild);
    }
}

// Inicializar funcionalidades adicionales
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        setupChangeConfirmation();
        setupSecurityValidation();
    }, 500);
});

console.log('✅ Editar.js cargado - Funcionalidades completas activas');
