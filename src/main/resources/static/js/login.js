// ===== LOGIN.JS - MEJORAS VISUALES + VALIDACIONES =====
console.log('🎨 Login.js iniciado - Mejoras visuales + validaciones');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM cargado, aplicando mejoras...');

    // Funcionalidades principales
    setupPasswordToggle();
    setupVisualEnhancements();
    setupFormValidation(); // ✅ NUEVA: Validaciones
    autoHideAlerts();
    loadRememberedEmail();

    console.log('✅ Todas las mejoras aplicadas');
});

// ===== TOGGLE DE CONTRASEÑA =====
function setupPasswordToggle() {
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    if (!togglePassword || !passwordInput) return;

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

// ===== VALIDACIONES DEL FORMULARIO =====
function setupFormValidation() {
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginBtn = document.getElementById('loginBtn');

    if (!form || !emailInput || !passwordInput || !loginBtn) return;

    console.log('🔍 Configurando validaciones...');

    // Validación en tiempo real del email
    emailInput.addEventListener('input', function() {
        validateEmail(this);
        updateSubmitButton();
    });

    emailInput.addEventListener('blur', function() {
        validateEmail(this);
        updateSubmitButton();
    });

    // Validación en tiempo real de la contraseña
    passwordInput.addEventListener('input', function() {
        validatePassword(this);
        updateSubmitButton();
    });

    passwordInput.addEventListener('blur', function() {
        validatePassword(this);
        updateSubmitButton();
    });

    // Validación antes del envío (NO previene el envío, solo mejora UX)
    form.addEventListener('submit', function(e) {
        console.log('📤 Formulario enviándose...');

        const emailValid = validateEmail(emailInput);
        const passwordValid = validatePassword(passwordInput);

        if (!emailValid || !passwordValid) {
            console.log('⚠️ Validaciones fallaron, pero permitiendo envío al backend');
            // NO hacemos e.preventDefault() - dejamos que Spring Security maneje
        }

        // Efecto visual de carga
        showLoadingState();
    });

    // Función para actualizar el estado del botón
    function updateSubmitButton() {
        const emailValid = isEmailValid(emailInput.value);
        const passwordValid = isPasswordValid(passwordInput.value);

        if (emailValid && passwordValid) {
            loginBtn.classList.remove('btn-disabled');
            loginBtn.classList.add('btn-ready');
        } else {
            loginBtn.classList.remove('btn-ready');
            loginBtn.classList.add('btn-disabled');
        }
    }

    console.log('✅ Validaciones configuradas');
}

// ===== VALIDACIÓN DE EMAIL =====
function validateEmail(input) {
    const email = input.value.trim();
    const isValid = isEmailValid(email);

    // Limpiar estados anteriores
    clearValidationState(input);

    if (email === '') {
        // Campo vacío - sin validación
        return false;
    } else if (isValid) {
        // Email válido
        setValidState(input, '✅ Email válido');
        return true;
    } else {
        // Email inválido
        setInvalidState(input, '❌ Ingresa un email válido (ejemplo: usuario@correo.com)');
        return false;
    }
}

// ===== VALIDACIÓN DE CONTRASEÑA =====
function validatePassword(input) {
    const password = input.value;
    const isValid = isPasswordValid(password);

    // Limpiar estados anteriores
    clearValidationState(input);

    if (password === '') {
        // Campo vacío - sin validación
        return false;
    } else if (isValid) {
        // Contraseña válida
        setValidState(input, '✅ Contraseña válida');
        return true;
    } else {
        // Contraseña inválida
        const requirements = getPasswordRequirements(password);
        setInvalidState(input, `❌ ${requirements}`);
        return false;
    }
}

// ===== FUNCIONES DE VALIDACIÓN =====
function isEmailValid(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isPasswordValid(password) {
    // Mínimo 6 caracteres (puedes ajustar según tus necesidades)
    return password.length >= 6;
}

function getPasswordRequirements(password) {
    if (password.length < 6) {
        return `La contraseña debe tener al menos 6 caracteres (actual: ${password.length})`;
    }
    return 'Contraseña válida';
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
    let feedback = input.parentNode.querySelector(`.${className}`);

    if (!feedback) {
        feedback = document.createElement('div');
        feedback.className = className;
        feedback.style.fontSize = '0.875rem';
        feedback.style.marginTop = '0.25rem';
        input.parentNode.appendChild(feedback);
    }

    return feedback;
}

// ===== MEJORAS VISUALES =====
function setupVisualEnhancements() {
    const form = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');

    if (!form || !loginBtn) return;

    // Efectos de focus en inputs
    const inputs = form.querySelectorAll('input');
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentNode.classList.add('input-focused');
        });

        input.addEventListener('blur', function() {
            this.parentNode.classList.remove('input-focused');
        });
    });
}

function showLoadingState() {
    const loginBtn = document.getElementById('loginBtn');
    const btnText = loginBtn.querySelector('.btn-text');
    const btnSpinner = loginBtn.querySelector('.btn-spinner');

    if (btnText && btnSpinner) {
        btnText.style.display = 'none';
        btnSpinner.style.display = 'inline-block';
        loginBtn.disabled = true;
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
        }, 5000);
    });
}

// ===== RECORDAR EMAIL =====
function loadRememberedEmail() {
    const emailInput = document.getElementById('username');
    const rememberCheckbox = document.getElementById('rememberMe');

    if (!emailInput) return;

    // Cargar email guardado
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        if (rememberCheckbox) {
            rememberCheckbox.checked = true;
        }

        // Validar email cargado
        setTimeout(() => validateEmail(emailInput), 100);
    }

    // Guardar email al enviar formulario
    const form = document.getElementById('loginForm');
    if (form && rememberCheckbox) {
        form.addEventListener('submit', function() {
            if (rememberCheckbox.checked) {
                localStorage.setItem('rememberedEmail', emailInput.value);
            } else {
                localStorage.removeItem('rememberedEmail');
            }
        });
    }
}

console.log('✅ Login.js cargado - Validaciones y mejoras visuales activas');
