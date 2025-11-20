// ===== CHECKOUT - JAVASCRIPT MEJORADO =====

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 Checkout - Inicializado');

    // Inicializar el checkout
    initializeCheckout();
});

// ===== INICIALIZACIÓN PRINCIPAL =====
function initializeCheckout() {
    // Variables para el wizard
    let currentStep = 1;
    const totalSteps = 3;
    const stepTitles = ["Seleccionar Barbero", "Seleccionar Fecha y Hora", "Confirmar Cita"];

    // Variables para almacenar la selección
    let selectedBarberoId = null;
    let selectedBarberoName = "";
    let selectedDate = null;
    let selectedTime = null;
    let totalDuration = 0;

    // Elementos DOM
    const stepIndicator = document.getElementById('step-indicator');
    const stepTitle = document.getElementById('step-title');
    const stepLabel = document.getElementById('step-label');
    const btnPrev = document.getElementById('btn-prev');
    const btnNext = document.getElementById('btn-next');
    const btnConfirm = document.getElementById('btn-confirm');
    const formBarberoId = document.getElementById('form-barbero-id');
    const formFecha = document.getElementById('form-fecha');
    const formHora = document.getElementById('form-hora');

    // ===== FUNCIONES PRINCIPALES =====

    // Calcular duración total de los servicios
    function calculateTotalDuration() {
        let duration = 0;
        document.querySelectorAll('[data-duration]').forEach(item => {
            duration += parseInt(item.dataset.duration) * parseInt(item.dataset.quantity || 1);
        });
        return duration || 30; // Default to 30 minutes if no duration found
    }

    // Actualizar el paso actual
    function updateStep() {
// Ocultar todos los pasos
        document.querySelectorAll('.step-content').forEach(step => {
            step.classList.add('d-none');
        });

        // Mostrar el paso actual
        document.getElementById(`step-${currentStep}`).classList.remove('d-none');

        // Actualizar indicadores
        stepIndicator.textContent = `Paso ${currentStep} de ${totalSteps}`;
        stepTitle.textContent = stepTitles[currentStep - 1];
        stepLabel.textContent = stepTitles[currentStep - 1];

        // Actualizar botones
        btnPrev.disabled = currentStep === 1;

        if (currentStep === totalSteps) {
            btnNext.classList.add('d-none');
            btnConfirm.classList.remove('d-none');
        } else {
            btnNext.classList.remove('d-none');
            btnConfirm.classList.add('d-none');
        }

        // Actualizar barra de progreso
        const progressFill = document.querySelector('.progress-fill');
        const progressPercentage = (currentStep / totalSteps) * 100;
        progressFill.style.width = `${progressPercentage}%`;

        // Actualizar pasos visuales
        updateProgressSteps();

        // Acciones específicas por paso
        if (currentStep === 1) {
            // Paso 1: Selección de barbero
            highlightSelectedBarbero();
            btnNext.disabled = !selectedBarberoId;
        } else if (currentStep === 2) {
            // Paso 2: Selección de fecha y hora
            document.getElementById('selected-barbero-name').textContent =
                selectedBarberoId === "0" ? "Cualquier barbero disponible" : selectedBarberoName;
            generateCalendar();

            // Desactivar botón siguiente hasta que se seleccione fecha y hora
            btnNext.disabled = !selectedDate || !selectedTime;
        } else if (currentStep === 3) {
            // Paso 3: Confirmación
            updateConfirmationDetails();
        }

        // Animación de entrada
        animateStepTransition();
    }

    // Actualizar pasos visuales en la barra de progreso
    function updateProgressSteps() {
        const progressSteps = document.querySelectorAll('.progress-step');

        progressSteps.forEach((step, index) => {
            step.classList.remove('active', 'current');

            if (index + 1 < currentStep) {
                step.classList.add('active');
            } else if (index + 1 === currentStep) {
                step.classList.add('current');
            }
        });
    }

    // Animación de transición entre pasos
    function animateStepTransition() {
        const currentStepElement = document.getElementById(`step-${currentStep}`);
        currentStepElement.style.opacity = '0';
        currentStepElement.style.transform = 'translateY(20px)';

        setTimeout(() => {
            currentStepElement.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            currentStepElement.style.opacity = '1';
            currentStepElement.style.transform = 'translateY(0)';
        }, 50);
    }

    // Resaltar el barbero seleccionado
    function highlightSelectedBarbero() {
        document.querySelectorAll('.barbero-card').forEach(card => {
            card.classList.remove('selected');
            if (card.dataset.barberoId === selectedBarberoId) {
                card.classList.add('selected');
            }
        });
    }

    // ===== FUNCIONES DE FECHA Y HORA =====

    // Función para verificar si una fecha es pasada o actual
    function isPastOrCurrentDateWithNoAvailableHours(date) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        // Si la fecha es anterior a hoy, es pasada
        if (date < today) {
            return true;
        }

        // Si es hoy, verificamos la hora
        if (date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate()) {

            // Obtener la hora actual
            const currentHour = now.getHours();
            const currentMinute = now.getMinutes();

            // Si ya son más de las 8:00 PM (hora de cierre), no hay horas disponibles
            if (currentHour >= 20) {
                return true;
            }

            // Si es después de las 7:30 PM, tampoco hay tiempo para un servicio
            if (currentHour === 19 && currentMinute >= 30) {
                return true;
            }
        }

        return false;
    }

    // Verificar si un día tiene disponibilidad
    function checkDayAvailability(date, barberoId) {
        return fetch(`/api/disponibilidad/dia-disponible?fecha=${date}&barberoId=${barberoId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin'
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Error en la respuesta del servidor: ${response.status}`);
                }
                return response.json();
            })
            .catch(error => {
                console.error('Error al verificar disponibilidad:', error);
                return false; // En caso de error, asumimos que no hay disponibilidad
            });
    }

    // Función para formatear hora en formato 12h
    function formatearHora(hora) {
        // Si la hora viene en formato "HH:MM:SS", extraer solo "HH:MM"
        if (hora.includes(':')) {
            const parts = hora.split(':');
            const timeParts = [parts[0], parts[1]];
            const hours = parseInt(timeParts[0]);
            const minutes = timeParts[1];
            const ampm = hours >= 12 ? 'PM' : 'AM';
            const displayHours = hours % 12 || 12;
            return `${displayHours}:${minutes} ${ampm}`;
        }
        return hora;
    }

    // Generar calendario
    function generateCalendar() {
        const now = new Date();
        const currentMonth = selectedDate ? new Date(selectedDate) : now;
        currentMonth.setDate(1); // Primer día del mes

        // Actualizar título del mes
        document.getElementById('current-month').textContent =
            currentMonth.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

        const calendarDays = document.getElementById('calendar-days');
        calendarDays.innerHTML = '';

        // Crear encabezados de días de la semana
        const weekdays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        weekdays.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-weekday';
            dayElement.textContent = day;
            calendarDays.appendChild(dayElement);
        });

        // Determinar el primer día del mes (0 = domingo, 1 = lunes, etc.)
        const firstDayOfMonth = currentMonth.getDay();

        // Añadir espacios en blanco para los días anteriores al primer día del mes
        for (let i = 0; i < firstDayOfMonth; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day empty';
            calendarDays.appendChild(emptyDay);
        }

        // Determinar el número de días en el mes
        const lastDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();

        // Crear los días del mes
        for (let day = 1; day <= lastDay; day++) {
            const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            dayElement.textContent = day;
            dayElement.dataset.date = date.toISOString().split('T')[0];

            // Verificar si la fecha es pasada o actual sin horas disponibles
            if (isPastOrCurrentDateWithNoAvailableHours(date)) {
                dayElement.classList.add('disabled');
            } else {
                dayElement.classList.add('selectable');

                // Marcar el día seleccionado
                if (selectedDate === dayElement.dataset.date) {
                    dayElement.classList.add('selected');
                }

                // Evento click para seleccionar fecha
                dayElement.addEventListener('click', function() {
                    if (!this.classList.contains('disabled')) {
                        // Desmarcar día anterior
                        document.querySelectorAll('.calendar-day.selected').forEach(day => {
                            day.classList.remove('selected');
                        });

                        // Marcar este día
                        this.classList.add('selected');
                        selectedDate = this.dataset.date;

                        // Limpiar selección de hora previa
                        selectedTime = null;
                        btnNext.disabled = true;

                        // Cargar horas disponibles
                        loadAvailableHours(selectedDate, selectedBarberoId);

                        // Mostrar notificación
                        showNotification('Fecha seleccionada correctamente', 'success');
                    }
                });
            }

            calendarDays.appendChild(dayElement);
        }

        // Si hay una fecha seleccionada, cargar las horas disponibles
        if (selectedDate) {
            loadAvailableHours(selectedDate, selectedBarberoId);
        } else {
            // Resetear el contenedor de horas
            const hoursContainer = document.getElementById('available-hours');
            hoursContainer.innerHTML = `
                <div class="placeholder-hours">
                    <i class="bi bi-clock"></i>
                    <p>Selecciona una fecha para ver las horas disponibles</p>
                </div>
            `;
        }
    }

    // Cargar horas disponibles
    function loadAvailableHours(date, barberoId) {
        const hoursContainer = document.getElementById('available-hours');
        hoursContainer.innerHTML = `
            <div class="placeholder-hours">
                <div class="spinner-border text-warning" role="status">
                    <span class="visually-hidden">Cargando...</span>
                </div>
                <p>Cargando horas disponibles...</p>
            </div>
        `;

        // Configurar la petición
        const fetchOptions = {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin'
        };

        // Usar la ruta correcta para obtener horas disponibles
        fetch(`/api/disponibilidad/horas?fecha=${date}&barberoId=${barberoId}`, fetchOptions)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Error en la respuesta del servidor: ${response.status}`);
                }
                return response.json();
            })
            .then(hours => {
                console.log("Fecha solicitada:", date);
                console.log("Barbero ID:", barberoId);
                console.log("Horas recibidas:", hours);

                hoursContainer.innerHTML = '';

                if (!hours || hours.length === 0) {
                    hoursContainer.innerHTML = `
                        <div class="placeholder-hours">
                            <i class="bi bi-calendar-x"></i>
                            <p>No hay horas disponibles para esta fecha</p>
                        </div>
                    `;
                    return;
                }

                // Crear contenedor de horas con diseño mejorado
                const hoursGrid = document.createElement('div');
                hoursGrid.className = 'hours-grid';

                hours.forEach(hourStr => {
                    // Formatear la hora para mostrar
                    const formattedHour = formatearHora(hourStr);

                    const hourBtn = document.createElement('button');
                    hourBtn.type = 'button';
                    hourBtn.className = 'hour-btn';
                    hourBtn.textContent = formattedHour;
                    hourBtn.dataset.hour = hourStr; // Guardar el valor original para enviar al servidor

                    // Calcular duración total de servicios
                    totalDuration = calculateTotalDuration();

                    // Añadir tooltip con información de duración
                    hourBtn.setAttribute('data-bs-toggle', 'tooltip');
                    hourBtn.setAttribute('data-bs-placement', 'top');
                    hourBtn.setAttribute('title', `Duración estimada: ${totalDuration} minutos`);

                    // Marcar hora seleccionada
                    if (selectedTime === hourStr) {
                        hourBtn.classList.add('active');
                    }

                    hourBtn.addEventListener('click', function() {
                        // Desmarcar hora anterior
                        document.querySelectorAll('.hour-btn.active').forEach(btn => {
                            btn.classList.remove('active');
                        });

                        // Marcar esta hora
                        this.classList.add('active');
                        selectedTime = this.dataset.hour;

                        // Habilitar botón siguiente
                        btnNext.disabled = false;

                        // Mostrar notificación
                        showNotification('Hora seleccionada correctamente', 'success');
                    });

                    hoursGrid.appendChild(hourBtn);
                });

                hoursContainer.appendChild(hoursGrid);

                // Inicializar tooltips
                var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'))
                var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
                    return new bootstrap.Tooltip(tooltipTriggerEl)
                });
            })
            .catch(error => {
                console.error('Error al cargar horas disponibles:', error);
                hoursContainer.innerHTML = `
                    <div class="placeholder-hours">
                        <i class="bi bi-exclamation-triangle text-danger"></i>
                        <p class="text-danger">Error al cargar horas disponibles</p>
                        <small>${error.message}</small>
                    </div>
                `;
            });
    }

    // Actualizar detalles de confirmación
    function updateConfirmationDetails() {
        document.getElementById('confirm-barbero').textContent =
            selectedBarberoId === "0" ? "Cualquier barbero disponible" : selectedBarberoName;

        document.getElementById('confirm-fecha').textContent =
            new Date(selectedDate).toLocaleDateString('es-ES', {
                weekday: 'long',
                day: '2-digit',
                month: 'long',
                year: 'numeric'
            });

        document.getElementById('confirm-hora').textContent = formatearHora(selectedTime);

        // Calcular duración total
        totalDuration = calculateTotalDuration();
        document.getElementById('confirm-duracion').textContent = `${totalDuration} minutos`;

        // Listar servicios
        const servicios = [];
        document.querySelectorAll('[data-service-name]').forEach(item => {
            const quantity = parseInt(item.dataset.quantity) || 1;
            if (quantity > 1) {
                servicios.push(`${item.dataset.serviceName} (x${quantity})`);
            } else {
                servicios.push(item.dataset.serviceName);
            }
        });
        document.getElementById('confirm-servicios').textContent = servicios.join(', ') || 'Servicios seleccionados';

        // Actualizar formulario
        formBarberoId.value = selectedBarberoId;
        formFecha.value = selectedDate;
        formHora.value = selectedTime;
    }

    // ===== EVENTOS DE INTERACCIÓN =====

    // Evento para selección de barbero
    document.querySelectorAll('.barbero-card').forEach(card => {
        card.addEventListener('click', function() {
            selectedBarberoId = this.dataset.barberoId;
            selectedBarberoName = this.querySelector('.barbero-name').textContent;
            highlightSelectedBarbero();
            btnNext.disabled = false;

            // Resetear fecha y hora al cambiar de barbero
            selectedDate = null;
            selectedTime = null;

            // Efecto visual
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);

            // Mostrar notificación
            showNotification(`Barbero "${selectedBarberoName}" seleccionado`, 'success');
        });
    });

    // Evento para cambiar barbero
    document.getElementById('change-barbero').addEventListener('click', function() {
        currentStep = 1;
        updateStep();
        showNotification('Puedes cambiar tu selección de barbero', 'info');
    });

    // Eventos para navegación
    btnPrev.addEventListener('click', function() {
        if (currentStep > 1) {
            currentStep--;
            updateStep();
        }
    });

    btnNext.addEventListener('click', function() {
        // Validaciones según el paso actual
        if (currentStep === 1) {
            if (!selectedBarberoId) {
                showNotification('Por favor, selecciona un barbero', 'warning');
                return;
            }
        } else if (currentStep === 2) {
            if (!selectedDate || !selectedTime) {
                showNotification('Por favor, selecciona fecha y hora', 'warning');
                return;
            }
        }

        if (currentStep < totalSteps) {
            currentStep++;
            updateStep();
        }
    });

    btnConfirm.addEventListener('click', function() {
        // Validar que se haya seleccionado barbero, fecha y hora
        if (!selectedBarberoId || !selectedDate || !selectedTime) {
            showNotification('Por favor, completa todos los datos de la cita', 'danger');
            return;
        }

        // Mostrar loading
        this.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status"></span>Procesando...';
        this.disabled = true;

        try {
            // Actualizar valores del formulario antes de enviar
            document.getElementById('form-barbero-id').value = selectedBarberoId;
            document.getElementById('form-fecha').value = selectedDate;
            document.getElementById('form-hora').value = selectedTime;

            console.log("Enviando formulario con datos:", {
                barberoId: selectedBarberoId,
                fecha: selectedDate,
                hora: selectedTime
            });

            // Mostrar notificación de éxito
            showNotification('Procesando tu cita...', 'info');

            // Enviar formulario
            setTimeout(() => {
                document.getElementById('checkout-form').submit();
            }, 1000);

        } catch (error) {
            console.error("Error al enviar el formulario:", error);
            showNotification("Error al procesar la solicitud: " + error.message, 'danger');

            // Restaurar botón
            this.innerHTML = '<i class="bi bi-credit-card me-2"></i>Continuar al pago';
            this.disabled = false;
        }
    });

    // ===== NAVEGACIÓN DEL CALENDARIO =====

    document.getElementById('prev-month').addEventListener('click', function() {
        const currentMonthText = document.getElementById('current-month').textContent;
        const [month, year] = currentMonthText.split(' ');
        const monthNames = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
        const monthIndex = monthNames.indexOf(month.toLowerCase());
        const yearNum = parseInt(year);

        if (monthIndex === -1) return;

        const newDate = new Date(yearNum, monthIndex - 1, 1);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // No permitir navegar a meses anteriores al actual
        if (newDate.getFullYear() < today.getFullYear() ||
            (newDate.getFullYear() === today.getFullYear() && newDate.getMonth() < today.getMonth())) {
            showNotification('No puedes seleccionar fechas pasadas', 'warning');
            return;
        }

        const currentMonth = new Date(selectedDate || new Date());
        currentMonth.setMonth(currentMonth.getMonth() - 1);
        currentMonth.setDate(1);
        selectedDate = null; // Resetear fecha seleccionada al cambiar de mes
        selectedTime = null; // Resetear hora seleccionada
        btnNext.disabled = true; // Desactivar botón siguiente
        generateCalendar();
    });

    document.getElementById('next-month').addEventListener('click', function() {
        const currentMonth = new Date(selectedDate || new Date());
        currentMonth.setMonth(currentMonth.getMonth() + 1);
        currentMonth.setDate(1);
        selectedDate = null; // Resetear fecha seleccionada al cambiar de mes
        selectedTime = null; // Resetear hora seleccionada
        btnNext.disabled = true; // Desactivar botón siguiente
        generateCalendar();
    });

    // ===== INICIALIZACIÓN =====

    // Inicializar el wizard
    updateStep();

    // Inicializar tooltips
    initializeTooltips();

    // Mostrar notificación de bienvenida
    setTimeout(() => {
        showNotification('¡Bienvenido al proceso de reserva!', 'info');
    }, 500);

    console.log('✅ Checkout inicializado correctamente');
}

// ===== FUNCIONES UTILITARIAS =====

function initializeTooltips() {
    // Inicializar tooltips de Bootstrap
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

function showNotification(message, type = 'info') {
    // Crear notificación toast
    const toastHtml = `
        <div class="toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : 'info'} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="bi bi-${type === 'success' ? 'check-circle' : type === 'danger' ? 'exclamation-triangle' : type === 'warning' ? 'exclamation-triangle' : 'info-circle'} me-2"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;

    // Agregar al contenedor de toasts o crear uno
    let toastContainer = document.querySelector('.toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '1055';
        toastContainer.style.marginTop = '100px'; // Para que no se oculte detrás del navbar
        document.body.appendChild(toastContainer);
    }

    toastContainer.insertAdjacentHTML('beforeend', toastHtml);

    // Mostrar toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 4000
    });
    toast.show();

    // Limpiar después de que se oculte
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    return new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(dateString));
}

// ===== MANEJO DE ERRORES GLOBAL =====
window.addEventListener('error', function(e) {
    console.error('❌ Error en checkout:', e.error);
    showNotification('Ha ocurrido un error inesperado', 'danger');
});

// ===== EVENTOS DE NAVEGACIÓN =====
window.addEventListener('beforeunload', function(e) {
    // Limpiar recursos si es necesario
    const tooltips = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltips.forEach(tooltip => {
        const tooltipInstance = bootstrap.Tooltip.getInstance(tooltip);
        if (tooltipInstance) {
            tooltipInstance.dispose();
        }
    });
});

// ===== EXPORTAR FUNCIONES PARA USO GLOBAL =====
window.BarberShopCheckout = {
    showNotification,
    formatCurrency,
    formatDate
};

console.log('🎯 Checkout - JavaScript cargado completamente');

