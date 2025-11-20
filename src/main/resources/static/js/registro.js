// ===== REGISTRO.JS - VALIDACIONES COMPLETAS =====
console.log('🎨 Registro.js iniciado - Validaciones completas');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM cargado, aplicando validaciones...');

    // Funcionalidades principales
    setupPasswordToggle();
    setupFormValidation();
    setupVisualEnhancements();
    autoHideAlerts();

    console.log('✅ Todas las validaciones aplicadas');
});

// ===== TOGGLE DE CONTRASEÑAS =====
function setupPasswordToggle() {
    // Toggle para contraseña principal
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.type === 'password' ? 'text' : 'password';
            passwordInput.type = type;

            const icon = this.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }

    // Toggle para confirmar contraseña
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    if (toggleConfirmPassword && confirmPasswordInput) {
        toggleConfirmPassword.addEventListener('click', function() {
            const type = confirmPasswordInput.type === 'password' ? 'text' : 'password';
            confirmPasswordInput.type = type;

            const icon = this.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            }
        });
    }
}

// ===== VALIDACIONES DEL FORMULARIO =====
function setupFormValidation() {
    const form = document.getElementById('registroForm');
    const nombreInput = document.getElementById('nombre');
    const correoInput = document.getElementById('correo');
    const telefonoInput = document.getElementById('telefono');
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirmPassword');
    const terminosCheckbox = document.getElementById('terminos');
    const registroBtn = document.getElementById('registroBtn');

    if (!form || !nombreInput || !correoInput || !telefonoInput ||
        !passwordInput || !confirmPasswordInput || !terminosCheckbox || !registroBtn) {
        console.log('❌ Algunos elementos del formulario no encontrados');
        return;
    }

    console.log('🔍 Configurando validaciones del registro...');

    // Validación en tiempo real
    nombreInput.addEventListener('input', function() {
        validateNombre(this);
        updateSubmitButton();
    });

    correoInput.addEventListener('input', function() {
        validateCorreo(this);
        updateSubmitButton();
    });

    telefonoInput.addEventListener('input', function() {
        validateTelefono(this);
        updateSubmitButton();
    });

    passwordInput.addEventListener('input', function() {
        validatePassword(this);
        // Revalidar confirmación si ya tiene contenido
        if (confirmPasswordInput.value) {
            validateConfirmPassword(confirmPasswordInput);
        }
        updateSubmitButton();
    });

    confirmPasswordInput.addEventListener('input', function() {
        validateConfirmPassword(this);
        updateSubmitButton();
    });

    terminosCheckbox.addEventListener('change', function() {
        validateTerminos(this);
        updateSubmitButton();
    });

    // Validación al enviar
    form.addEventListener('submit', function(e) {
        console.log('📤 Formulario enviándose...');

        const nombreValid = validateNombre(nombreInput);
        const correoValid = validateCorreo(correoInput);
        const telefonoValid = validateTelefono(telefonoInput);
        const passwordValid = validatePassword(passwordInput);
        const confirmPasswordValid = validateConfirmPassword(confirmPasswordInput);
        const terminosValid = validateTerminos(terminosCheckbox);

        if (!nombreValid || !correoValid || !telefonoValid ||
            !passwordValid || !confirmPasswordValid || !terminosValid) {
            console.log('⚠️ Validaciones fallaron, pero permitiendo envío al backend');
        }

        showLoadingState();
    });

    // Función para actualizar el estado del botón
    function updateSubmitButton() {
        const nombreValid = isNombreValid(nombreInput.value);
        const correoValid = isCorreoValid(correoInput.value);
        const telefonoValid = isTelefonoValid(telefonoInput.value);
        const passwordValid = isPasswordValid(passwordInput.value);
        const confirmPasswordValid = isConfirmPasswordValid(confirmPasswordInput.value, passwordInput.value);
        const terminosValid = terminosCheckbox.checked;

        if (nombreValid && correoValid && telefonoValid &&
            passwordValid && confirmPasswordValid && terminosValid) {
            registroBtn.classList.remove('btn-disabled');
            registroBtn.classList.add('btn-ready');
            registroBtn.disabled = false;
        } else {
            registroBtn.classList.remove('btn-ready');
            registroBtn.classList.add('btn-disabled');
            registroBtn.disabled = true;
        }
    }

    console.log('✅ Validaciones del registro configuradas');
}

// ===== VALIDACIÓN DE NOMBRE =====
function validateNombre(input) {
    const nombre = input.value.trim();
    const isValid = isNombreValid(nombre);

    clearValidationState(input);

    if (nombre === '') {
        return false;
    } else if (isValid) {
        setValidState(input, '✅ Nombre válido');
        return true;
    } else {
        setInvalidState(input, '❌ Ingresa tu nombre completo (mínimo 2 palabras)');
        return false;
    }
}

// ===== VALIDACIÓN DE CORREO =====
function validateCorreo(input) {
    const correo = input.value.trim();
    const isValid = isCorreoValid(correo);

    clearValidationState(input);

    if (correo === '') {
        return false;
    } else if (isValid) {
        setValidState(input, '✅ Correo válido');
        return true;
    } else {
        setInvalidState(input, '❌ Ingresa un correo válido (ejemplo@correo.com)');
        return false;
    }
}

// ===== VALIDACIÓN DE TELÉFONO =====
function validateTelefono(input) {
    const telefono = input.value.trim();
    const isValid = isTelefonoValid(telefono);

    clearValidationState(input);

    if (telefono === '') {
        return false;
    } else if (isValid) {
        setValidState(input, '✅ Teléfono válido');
        return true;
    } else {
        setInvalidState(input, '❌ Ingresa un teléfono válido (10 dígitos, ej: 300 123 4567)');
        return false;
    }
}

// ===== VALIDACIÓN DE CONTRASEÑA =====
function validatePassword(input) {
    const password = input.value;
    const requirements = getPasswordRequirements(password);

    clearValidationState(input);

    if (password === '') {
        return false;
    } else if (requirements.isValid) {
        setValidState(input, '✅ Contraseña segura');
        return true;
    } else {
        setInvalidState(input, `❌ ${requirements.message}`);
        return false;
    }
}

// ===== VALIDACIÓN DE CONFIRMAR CONTRASEÑA =====
function validateConfirmPassword(input) {
    const confirmPassword = input.value;
    const password = document.getElementById('password').value;
    const isValid = isConfirmPasswordValid(confirmPassword, password);

    clearValidationState(input);

    if (confirmPassword === '') {
        return false;
    } else if (isValid) {
        setValidState(input, '✅ Las contraseñas coinciden');
        return true;
    } else {
        setInvalidState(input, '❌ Las contraseñas no coinciden');
        return false;
    }
}

// ===== VALIDACIÓN DE TÉRMINOS =====
function validateTerminos(checkbox) {
    const isValid = checkbox.checked;

    const wrapper = checkbox.closest('.form-check');
    if (wrapper) {
        wrapper.classList.remove('is-valid', 'is-invalid');

        if (isValid) {
            wrapper.classList.add('is-valid');
        } else {
            wrapper.classList.add('is-invalid');
        }
    }

    return isValid;
}

// ===== FUNCIONES DE VALIDACIÓN (CONTINUACIÓN) =====
function isNombreValid(nombre) {
    // Mínimo 2 palabras, cada una con al menos 2 caracteres
    const palabras = nombre.trim().split(/\s+/);
    return palabras.length >= 2 && palabras.every(palabra => palabra.length >= 2);
}

function isCorreoValid(correo) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(correo);
}

function isTelefonoValid(telefono) {
    // Remover espacios, guiones y paréntesis para validar solo números
    const numeroLimpio = telefono.replace(/[\s\-\(\)]/g, '');
    // Validar que tenga 10 dígitos y empiece con 3 (celular colombiano)
    const telefonoRegex = /^3\d{9}$/;
    return telefonoRegex.test(numeroLimpio);
}

function isPasswordValid(password) {
    return getPasswordRequirements(password).isValid;
}

function isConfirmPasswordValid(confirmPassword, password) {
    return confirmPassword === password && password.length > 0;
}

function getPasswordRequirements(password) {
    const requirements = {
        minLength: password.length >= 8,
        hasUpper: /[A-Z]/.test(password),
        hasLower: /[a-z]/.test(password),
        hasNumber: /\d/.test(password),
        hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    const validCount = Object.values(requirements).filter(Boolean).length;

    if (password.length < 8) {
        return {
            isValid: false,
            message: `Mínimo 8 caracteres (actual: ${password.length})`
        };
    }

    if (validCount < 3) {
        const missing = [];
        if (!requirements.hasUpper) missing.push('mayúscula');
        if (!requirements.hasLower) missing.push('minúscula');
        if (!requirements.hasNumber) missing.push('número');
        if (!requirements.hasSpecial) missing.push('símbolo');

        return {
            isValid: false,
            message: `Incluye al menos: ${missing.slice(0, 2).join(', ')}`
        };
    }

    return {
        isValid: true,
        message: 'Contraseña segura'
    };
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
    let container = input.parentNode;
    if (container.classList.contains('password-input-container')) {
        container = container.parentNode;
    }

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

// ===== MEJORAS VISUALES =====
function setupVisualEnhancements() {
    const form = document.getElementById('registroForm');

    if (!form) return;

    // Efectos de focus en inputs
    const inputs = form.querySelectorAll('input');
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

    // Formateo automático del teléfono
    const telefonoInput = document.getElementById('telefono');
    if (telefonoInput) {
        telefonoInput.addEventListener('input', function() {
            let valor = this.value.replace(/\D/g, ''); // Solo números

            // Formatear como XXX XXX XXXX
            if (valor.length >= 6) {
                valor = valor.substring(0, 3) + ' ' + valor.substring(3, 6) + ' ' + valor.substring(6, 10);
            } else if (valor.length >= 3) {
                valor = valor.substring(0, 3) + ' ' + valor.substring(3);
            }

            this.value = valor;
        });
    }

    // Capitalizar nombre automáticamente
    const nombreInput = document.getElementById('nombre');
    if (nombreInput) {
        nombreInput.addEventListener('input', function() {
            const cursorPos = this.selectionStart;
            const valor = this.value;

            // Capitalizar primera letra de cada palabra
            const valorCapitalizado = valor.replace(/\b\w/g, l => l.toUpperCase());

            if (valor !== valorCapitalizado) {
                this.value = valorCapitalizado;
                this.setSelectionRange(cursorPos, cursorPos);
            }
        });
    }
}

function showLoadingState() {
    const registroBtn = document.getElementById('registroBtn');
    const btnText = registroBtn.querySelector('.btn-text');
    const btnSpinner = registroBtn.querySelector('.btn-spinner');

    if (btnText && btnSpinner) {
        btnText.style.display = 'none';
        btnSpinner.style.display = 'inline-block';
        registroBtn.disabled = true;
        registroBtn.classList.remove('btn-ready');
        registroBtn.classList.add('btn-disabled');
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
        }, 8000); // 8 segundos para registro (más tiempo para leer)
    });
}

// ===== INDICADOR DE FORTALEZA DE CONTRASEÑA =====
function createPasswordStrengthIndicator() {
    const passwordInput = document.getElementById('password');
    if (!passwordInput) return;

    const wrapper = passwordInput.closest('.input-wrapper');
    if (!wrapper) return;

    // Crear indicador si no existe
    let strengthIndicator = wrapper.querySelector('.password-strength');
    if (!strengthIndicator) {
        strengthIndicator = document.createElement('div');
        strengthIndicator.className = 'password-strength';
        strengthIndicator.innerHTML = `
            <div class="strength-bars">
                <div class="strength-bar"></div>
                <div class="strength-bar"></div>
                <div class="strength-bar"></div>
                <div class="strength-bar"></div>
            </div>
            <span class="strength-text">Ingresa tu contraseña</span>
        `;
        wrapper.appendChild(strengthIndicator);
    }

    // Actualizar indicador en tiempo real
    passwordInput.addEventListener('input', function() {
        updatePasswordStrength(this.value, strengthIndicator);
    });
}

function updatePasswordStrength(password, indicator) {
    const bars = indicator.querySelectorAll('.strength-bar');
    const text = indicator.querySelector('.strength-text');

    if (password.length === 0) {
        bars.forEach(bar => bar.className = 'strength-bar');
        text.textContent = 'Ingresa tu contraseña';
        return;
    }

    const requirements = getPasswordRequirements(password);
    let strength = 0;

    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

    // Limpiar barras
    bars.forEach(bar => bar.className = 'strength-bar');

    // Aplicar colores según fortaleza
    const strengthLevels = ['weak', 'fair', 'good', 'strong'];
    const strengthTexts = ['Muy débil', 'Débil', 'Buena', 'Fuerte'];

    let level = Math.min(Math.floor(strength / 1.25), 3);

    for (let i = 0; i <= level; i++) {
        if (bars[i]) {
            bars[i].classList.add(strengthLevels[level]);
        }
    }

    text.textContent = strengthTexts[level];
}

// Inicializar indicador de fortaleza
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(createPasswordStrengthIndicator, 100);
});

console.log('✅ Registro.js cargado - Validaciones completas activas');
