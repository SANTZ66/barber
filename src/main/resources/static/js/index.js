// ==============================================
// VARIABLES GLOBALES Y ELEMENTOS DOM
// ==============================================
let heroImage;

// ==============================================
// UTILIDADES
// ==============================================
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

// ==============================================
// ANIMACIONES Y EFECTOS VISUALES
// ==============================================
function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    // Animaciones para feature cards
    document.querySelectorAll('.feature-card').forEach((card, index) => {
        card.classList.add('fade-in');
        card.style.animationDelay = `${index * 0.2}s`;
        observer.observe(card);
    });

    // Animaciones para team cards
    document.querySelectorAll('.team-card').forEach((card, index) => {
        if (index % 2 === 0) {
            card.classList.add('slide-in-left');
        } else {
            card.classList.add('slide-in-right');
        }
        card.style.animationDelay = `${index * 0.3}s`;
        observer.observe(card);
    });

    // Animaciones para article cards
    document.querySelectorAll('.article-card, .featured-article').forEach((card, index) => {
        card.classList.add('fade-in');
        card.style.animationDelay = `${index * 0.1}s`;
        observer.observe(card);
    });
}

function createParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    // Evitar crear partículas duplicadas
    if (hero.querySelector('.particles')) return;

    const particlesContainer = document.createElement('div');
    particlesContainer.classList.add('particles');
    hero.appendChild(particlesContainer);

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDelay = Math.random() * 6 + 's';
        particle.style.animationDuration = (Math.random() * 3 + 3) + 's';
        particlesContainer.appendChild(particle);
    }
}

function typeWriter(element, text, speed = 100) {
    if (!element) return;

    let i = 0;
    element.innerHTML = '';

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        }
    }

    type();
}

function initHeroAnimations() {
    // Crear partículas
    createParticles();

    // Efecto de escritura para el título
    const heroTitle = document.querySelector('.hero-title');
    if (heroTitle) {
        const originalText = heroTitle.textContent;
        setTimeout(() => {
            typeWriter(heroTitle, originalText, 50);
        }, 1500);
    }
}

// ==============================================
// EFECTOS DE SCROLL Y PARALLAX
// ==============================================
function initScrollEffects() {
    const optimizedScrollHandler = debounce(() => {
        const scrolled = window.pageYOffset;

        // Efecto parallax para hero image
        heroImage = document.querySelector('.hero-image-container');
        if (heroImage) {
            const rate = scrolled * -0.3;
            heroImage.style.transform = `translateY(${rate}px)`;
        }
    }, 16);

    return optimizedScrollHandler;
}

// ==============================================
// FUNCIONES ADICIONALES
// ==============================================
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

function initLoadingAnimation() {
    const loading = document.querySelector('.loading');
    if (loading) {
        setTimeout(() => {
            loading.classList.add('hide');
            setTimeout(() => {
                loading.remove();
            }, 500);
        }, 1000);
    }
}

function addRippleEffect() {
    document.querySelectorAll('button, .btn-hero-primary, .btn-hero-secondary').forEach(button => {
        button.classList.add('ripple');
    });
}

function addHoverSounds() {
    const buttons = document.querySelectorAll('button, .nav-link, .feature-card, .team-card');
    buttons.forEach(button => {
        button.addEventListener('mouseenter', () => {
            button.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
        });
    });
}

function lazyLoadImages() {
    const images = document.querySelectorAll('img[data-src]');
    if (images.length === 0) return;

    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('lazy');
                imageObserver.unobserve(img);
            }
        });
    });

    images.forEach(img => imageObserver.observe(img));
}

// Funciones utilitarias adicionales
function animateCounter(element, target, duration = 2000) {
    let start = 0;
    const increment = target / (duration / 16);

    function updateCounter() {
        start += increment;
        if (start < target) {
            element.textContent = Math.floor(start);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    }

    updateCounter();
}

function validateForm(form) {
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;

    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        } else {
            input.classList.remove('error');
        }
    });

    return isValid;
}

function toggleTheme() {
    const body = document.body;
    const currentTheme = body.getAttribute('data-theme');

    if (currentTheme === 'light') {
        body.setAttribute('data-theme', 'dark');
        // Nota: localStorage no está disponible en Claude.ai artifacts
        // localStorage.setItem('theme', 'dark');
    } else {
        body.setAttribute('data-theme', 'light');
        // localStorage.setItem('theme', 'light');
    }
}

// ==============================================
// INICIALIZACIÓN PRINCIPAL
// ==============================================
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar efectos de scroll y parallax
    const scrollEffectsHandler = initScrollEffects();

    // Aplicar handler de scroll
    window.addEventListener('scroll', scrollEffectsHandler);

    // Inicializar todas las animaciones y efectos
    initScrollAnimations();
    initHeroAnimations();
    initSmoothScrolling();
    initLoadingAnimation();
    addRippleEffect();
    addHoverSounds();
    lazyLoadImages();

    // Cargar tema por defecto
    document.body.setAttribute('data-theme', 'dark');
});

// ==============================================
// EVENT LISTENERS GLOBALES
// ==============================================
window.addEventListener('load', () => {
    // Animación de carga
    initLoadingAnimation();
});

// Manejo de errores
window.addEventListener('error', (e) => {
    console.error('Error occurred:', e.error);
});

// Service Worker (opcional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then((registration) => {
                console.log('SW registered: ', registration);
            })
            .catch((registrationError) => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
