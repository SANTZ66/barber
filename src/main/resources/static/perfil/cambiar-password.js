// ===== CAMBIAR CONTRASEÑA - FUNCIONALIDADES COMPLETAS =====
console.log('🔐 Cambiar contraseña iniciado - Validaciones de seguridad');

document.addEventListener('DOMContentLoaded', function() {
    console.log('✅ DOM cargado, aplicando funcionalidades de seguridad...');

    // Inicializar funcionalidades principales
    setupPasswordValidation();
    setupPasswordToggle();
    setupFormValidation();
    setupVisualEnhancements();
    autoHideAlerts();

    console.log('✅ Todas las funcionalidades de seguridad aplicadas');
});

// ===== CONFIGURACIÓN DE VALIDACIÓN DE CONTRASEÑAS =====
function setupPasswordValidation() {
    const passwordNueva = document.getElementById('passwordNueva');
    const passwordConfirmar = document.getElementById('passwordConfirmar');
    const passwordStrength = document.getElementById('passwordStrength');
    const passwordFeedback = document.getElementById('passwordFeedback');
    const passwordMatch = document.getElementById('passwordMatch');

    // Elementos de requisitos
    const requirements = {
        length: document.getElementById('req-length'),
        uppercase: document.getElementById('req-uppercase'),
        lowercase: document.getElementById('req-lowercase'),
        number: document.getElementById('req-number'),
        special: document.getElementById('req-special')
    };

    if (!passwordNueva || !passwordConfirmar) {
        console.log('❌ Elementos de contraseña no encontrados');
        return;
    }

    console.log('🔍 Configurando validación de contraseñas...');

    // Validación en tiempo real de la nueva contraseña
    passwordNueva.addEventListener('input', function() {
        const password = this.value;
        validatePasswordStrength(password, passwordStrength, passwordFeedback, requirements);
        checkPasswordMatch(passwordNueva, passwordConfirmar, passwordMatch);
        updateSubmitButton();
    });

    // Validación de coincidencia
    passwordConfirmar.addEventListener('input', function() {
        checkPasswordMatch(passwordNueva, passwordConfirmar, passwordMatch);
        updateSubmitButton();
    });

    // Validación inicial
    setTimeout(() => {
        if (passwordNueva.value) {
            validatePasswordStrength(passwordNueva.value, passwordStrength, passwordFeedback, requirements);
        }
        if (passwordConfirmar.value) {
            checkPasswordMatch(passwordNueva, passwordConfirmar, passwordMatch);
        }
        updateSubmitButton();
    }, 100);

    console.log('✅ Validación de contraseñas configurada');
}

// ===== VALIDACIÓN DE FORTALEZA DE CONTRASEÑA =====
function validatePasswordStrength(password, strengthElement, feedbackElement, requirements) {
    // Verificar requisitos individuales
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    // Actualizar indicadores visuales de requisitos
    updateRequirement(requirements.length, checks.length);
    updateRequirement(requirements.uppercase, checks.uppercase);
    updateRequirement(requirements.lowercase, checks.lowercase);
    updateRequirement(requirements.number, checks.number);
    updateRequirement(requirements.special, checks.special);

    // Calcular fortaleza general
    const metRequirements = Object.values(checks).filter(Boolean).length;
    let strengthLevel = 'weak';
    let strengthText = 'Contraseña débil';
    let strengthColor = '#DC3545';

    if (password === '') {
        strengthElement.className = 'password-strength';
        feedbackElement.textContent = '';
        feedbackElement.style.color = '';
        return false;
    }

    if (metRequirements >= 5) {
        strengthLevel = 'strong';
        strengthText = '🛡️ Contraseña muy segura';
        strengthColor = '#28A745';
    } else if (metRequirements >= 3) {
        strengthLevel = 'medium';
        strengthText = '⚠️ Contraseña moderada';
        strengthColor = '#FFC107';
    } else {
        strengthLevel = 'weak';
        strengthText = '❌ Contraseña débil';
        strengthColor = '#DC3545';
    }

    // Actualizar indicador visual
    strengthElement.className = `password-strength ${strengthLevel}`;
    feedbackElement.textContent = strengthText;
    feedbackElement.style.color = strengthColor;
    feedbackElement.style.fontWeight = '600';

    return metRequirements >= 5;
}

// ===== ACTUALIZAR ESTADO DE REQUISITO =====
function updateRequirement(element, isMet) {
    if (!element) return;

    const icon = element.querySelector('i');

    if (isMet) {
        element.classList.add('met');
        element.classList.remove('not-met');
        if (icon) {
            icon.className = 'fas fa-check-circle';
        }
    } else {
        element.classList.add('not-met');
        element.classList.remove('met');
        if (icon) {
            icon.className = 'fas fa-times-circle';
        }
    }
}

// ===== VERIFICAR COINCIDENCIA DE CONTRASEÑAS =====
function checkPasswordMatch(passwordInput, confirmInput, matchElement) {
    const password = passwordInput.value;
    const confirm = confirmInput.value;

    if (!matchElement) return false;

    if (confirm === '') {
        matchElement.textContent = '';
        matchElement.className = 'password-match-feedback';
        return false;
    }

    if (password === confirm) {
        matchElement.innerHTML = '<i class="fas fa-check-circle me-1"></i>Las contraseñas coinciden';
        matchElement.className = 'password-match-feedback success';
        return true;
    } else {
        matchElement.innerHTML = '<i class="fas fa-times-circle me-1"></i>Las contraseñas no coinciden';
        matchElement.className = 'password-match-feedback error';
        return false;
    }
}

// ===== BOTONES PARA MOSTRAR/OCULTAR CONTRASEÑA =====
function setupPasswordToggle() {
    const toggleButtons = document.querySelectorAll('.password-toggle');

    toggleButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetId = this.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const icon = this.querySelector('i');

            if (!input || !icon) return;

            if (input.type === 'password') {
                input.type = 'text';
                icon.className = 'fas fa-eye-slash';
                this.setAttribute('aria-label', 'Ocultar contraseña');
            } else {
                input.type = 'password';
                icon.className = 'fas fa-eye';
                this.setAttribute('aria-label', 'Mostrar contraseña');
            }

            // Efecto visual
            this.style.transform = 'scale(0.9)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);
        });
    });

    console.log('✅ Botones de mostrar/ocultar contraseña configurados');
}

// ===== VALIDACIÓN COMPLETA DEL FORMULARIO =====
function setupFormValidation() {
    const form = document.getElementById('formCambiarPassword');
    const submitBtn = document.getElementById('submitBtn');

    if (!form || !submitBtn) {
        console.log('❌ Formulario o botón no encontrado');
        return;
    }

    console.log('🔍 Configurando validación del formulario...');

    // Validación al enviar
    form.addEventListener('submit', function(e) {
        console.log('📤 Formulario enviándose...');

        const passwordActual = document.getElementById('passwordActual').value;
        const passwordNueva = document.getElementById('passwordNueva').value;
        const passwordConfirmar = document.getElementById('passwordConfirmar').value;

        let isValid = true;
        let errorMessage = '';

        // Validar contraseña actual
        if (!passwordActual.trim()) {
            isValid = false;
            errorMessage = 'Por favor, ingresa tu contraseña actual';
        }
        // Validar nueva contraseña
        else if (!isPasswordValid(passwordNueva)) {
            isValid = false;
            errorMessage = 'La nueva contraseña no cumple con todos los requisitos de seguridad';
        }
        // Validar coincidencia
        else if (passwordNueva !== passwordConfirmar) {
            isValid = false;
            errorMessage = 'Las contraseñas nuevas no coinciden';
        }
        // Validar que no sean iguales
        else if (passwordActual === passwordNueva) {
            isValid = false;
            errorMessage = 'La nueva contraseña debe ser diferente a la actual';
        }

        if (!isValid) {
            e.preventDefault();
            showErrorAlert(errorMessage);
            return false;
        }

        // Mostrar estado de carga
        showLoadingState(submitBtn);
    });

    console.log('✅ Validación del formulario configurada');
}

// ===== VERIFICAR SI LA CONTRASEÑA ES VÁLIDA =====
function isPasswordValid(password) {
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    return Object.values(checks).every(Boolean);
}

// ===== ACTUALIZAR ESTADO DEL BOTÓN DE ENVÍO =====
function updateSubmitButton() {
    const submitBtn = document.getElementById('submitBtn');
    const passwordActual = document.getElementById('passwordActual');
    const passwordNueva = document.getElementById('passwordNueva');
    const passwordConfirmar = document.getElementById('passwordConfirmar');

    if (!submitBtn || !passwordActual || !passwordNueva || !passwordConfirmar) return;

    const isCurrentValid = passwordActual.value.trim() !== '';
    const isNewValid = isPasswordValid(passwordNueva.value);
    const isMatchValid = passwordNueva.value === passwordConfirmar.value && passwordConfirmar.value !== '';
    const isDifferent = passwordActual.value !== passwordNueva.value;

    const allValid = isCurrentValid && isNewValid && isMatchValid && isDifferent;

    if (allValid) {
        submitBtn.disabled = false;
        submitBtn.classList.remove('btn-disabled');
        submitBtn.classList.add('btn-ready');
    } else {
        submitBtn.disabled = true;
        submitBtn.classList.remove('btn-ready');
        submitBtn.classList.add('btn-disabled');
    }
}

// ===== MEJORAS VISUALES =====
function setupVisualEnhancements() {
    const form = document.getElementById('formCambiarPassword');

    if (!form) return;

    // Efectos de focus en inputs
    const inputs = form.querySelectorAll('input[type="password"]');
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

    // Animaciones en tarjetas
    const cards = document.querySelectorAll('.password-card, .security-info-card');
    cards.forEach((card, index) => {
        card.style.animationDelay = `${index * 0.2}s`;

        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-8px) scale(1.02)';
        });

        card.addEventListener('mouseleave', function() {
            this.style.transform = 'translateY(0) scale(1)';
        });
    });

    // Efectos en requisitos
    const requirements = document.querySelectorAll('.requirement-item');
    requirements.forEach((req, index) => {
        req.style.animationDelay = `${0.1 + (index * 0.1)}s`;
    });

    console.log('✅ Mejoras visuales aplicadas');
}

// ===== ESTADO DE CARGA =====
function showLoadingState(button) {
    const btnText = button.querySelector('.btn-text');
    const btnSpinner = button.querySelector('.btn-spinner');

    if (btnText && btnSpinner) {
        btnText.style.display = 'none';
        btnSpinner.style.display = 'inline-flex';
        button.disabled = true;
        button.classList.add('btn-loading');
    }
}

// ===== MOSTRAR ALERTA DE ERROR =====
function showErrorAlert(message) {
    // Crear alerta temporal
    const alertDiv = document.createElement('div');
    alertDiv.className = 'alert alert-danger alert-dismissible fade show custom-alert';
    alertDiv.innerHTML = `
        <div class="alert-content">
            <i class="fas fa-exclamation-circle alert-icon"></i>
            <div class="alert-text">
                <strong>Error</strong>
                <span>${message}</span>
            </div>
        </div>
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    // Insertar antes del formulario
    const form = document.getElementById('formCambiarPassword');
    const card = form.closest('.password-card');
    card.parentNode.insertBefore(alertDiv, card);

    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
        if (alertDiv && alertDiv.parentNode) {
            try {
                const bsAlert = new bootstrap.Alert(alertDiv);
                bsAlert.close();
            } catch (e) {
                alertDiv.remove();
            }
        }
    }, 5000);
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

// ===== FUNCIONES DE SEGURIDAD ADICIONALES =====
function checkPasswordSecurity() {
    // Verificar si el usuario está usando una contraseña común
    const commonPasswords = [
        'password', '123456', '123456789', 'qwerty', 'abc123',
        'password123', 'admin', 'letmein', 'welcome', 'monkey'
    ];

    const passwordInput = document.getElementById('passwordNueva');
    if (!passwordInput) return;

    passwordInput.addEventListener('blur', function() {
        const password = this.value.toLowerCase();

        if (commonPasswords.includes(password)) {
            showWarningMessage('⚠️ Esta contraseña es muy común. Te recomendamos usar una más segura.');
        }
    });
}

function showWarningMessage(message) {
    const existingWarning = document.querySelector('.password-warning');
    if (existingWarning) {
        existingWarning.remove();
    }

    const warningDiv = document.createElement('div');
    warningDiv.className = 'password-warning alert alert-warning';
    warningDiv.innerHTML = `
        <i class="fas fa-exclamation-triangle me-2"></i>
        ${message}
    `;

    const passwordInput = document.getElementById('passwordNueva');
    const wrapper = passwordInput.closest('.input-wrapper');
    wrapper.appendChild(warningDiv);

    setTimeout(() => {
        if (warningDiv && warningDiv.parentNode) {
            warningDiv.remove();
        }
    }, 4000);
}

// ===== INICIALIZACIÓN ADICIONAL =====
document.addEventListener('DOMContentLoaded', function() {
    setTimeout(() => {
        checkPasswordSecurity();

        // Agregar tooltips a los iconos
        const icons = document.querySelectorAll('[data-bs-toggle="tooltip"]');
        icons.forEach(icon => {
            new bootstrap.Tooltip(icon);
        });
    }, 500);
});

console.log('✅ Cambiar-password.js cargado - Funcionalidades de seguridad completas');
