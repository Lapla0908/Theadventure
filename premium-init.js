/* ========================================
   PREMIUM DESIGN INITIALIZER
   Auto-applies premium classes to elements
   ======================================== */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('%c✨ Premium Design System Activated', 'font-size: 16px; font-weight: bold; color: #667eea; background: linear-gradient(135deg, #667eea, #764ba2); padding: 10px 20px; border-radius: 8px; color: white;');

    // Apply premium classes to buttons
    applyPremiumButtons();

    // Apply premium classes to cards
    applyPremiumCards();

    // Initialize particle effects
    initParticleEffects();

    // Initialize button click effects
    initButtonEffects();

    // Initialize card hover effects
    initCardHoverEffects();

    // Apply animations on scroll
    initScrollAnimations();

    // Initialize loading transitions
    initPageTransitions();
});

// ========== APPLY PREMIUM BUTTON CLASSES ==========
function applyPremiumButtons() {
    // Primary buttons
    document.querySelectorAll('.btn-primary, .btn.btn-primary, button[class*="btn-primary"]').forEach(btn => {
        if (!btn.classList.contains('btn-premium')) {
            btn.classList.add('btn-premium', 'btn-primary-premium');
        }
    });

    // Secondary buttons
    document.querySelectorAll('.btn-secondary, .btn-back').forEach(btn => {
        if (!btn.classList.contains('btn-premium')) {
            btn.classList.add('btn-premium', 'btn-secondary-premium');
        }
    });

    // Danger buttons
    document.querySelectorAll('.btn-danger, .btn-quit').forEach(btn => {
        if (!btn.classList.contains('btn-premium')) {
            btn.classList.add('btn-premium', 'btn-danger-premium');
        }
    });

    // Success buttons (for correct answers)
    document.querySelectorAll('.action-know').forEach(btn => {
        if (!btn.classList.contains('btn-premium')) {
            btn.classList.add('btn-premium', 'btn-success-premium');
        }
    });

    // All other buttons
    document.querySelectorAll('button:not(.btn-premium)').forEach(btn => {
        // Skip if already has premium class
        if (!btn.classList.contains('btn-premium')) {
            btn.classList.add('btn-premium', 'btn-primary-premium');
        }
    });
}

// ========== APPLY PREMIUM CARD CLASSES ==========
function applyPremiumCards() {
    // Menu cards
    document.querySelectorAll('.menu-card').forEach(card => {
        if (!card.classList.contains('card-premium-applied')) {
            card.classList.add('card-premium-applied');
            enhanceMenuCard(card);
        }
    });

    // Question cards
    document.querySelectorAll('.question-card-modern').forEach(card => {
        if (!card.classList.contains('card-premium')) {
            card.classList.add('card-premium');
        }
    });

    // Flashcards
    document.querySelectorAll('.flashcard').forEach(card => {
        enhanceFlashcard(card);
    });
}

// ========== ENHANCE MENU CARD ==========
function enhanceMenuCard(card) {
    // Add glow effect
    if (!card.querySelector('.card-glow')) {
        const glow = document.createElement('div');
        glow.className = 'card-glow';
        card.appendChild(glow);
    }

    // Add shimmer effect on hover
    card.addEventListener('mouseenter', () => {
        addShimmerEffect(card);
    });
}

// ========== ENHANCE FLASHCARD ==========
function enhanceFlashcard(card) {
    card.addEventListener('click', () => {
        createParticles(card);
    });
}

// ========== PARTICLE EFFECTS ==========
function initParticleEffects() {
    // Add particles on button clicks
    document.addEventListener('click', (e) => {
        if (e.target.matches('button, .btn, .option-card')) {
            createParticles(e.target, e.clientX, e.clientY);
        }
    });
}

function createParticles(element, x, y) {
    const rect = element.getBoundingClientRect();
    const centerX = x || rect.left + rect.width / 2;
    const centerY = y || rect.top + rect.height / 2;

    const particleCount = 8;
    const colors = ['#667eea', '#764ba2', '#f093fb', '#ffffff'];

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = centerX + 'px';
        particle.style.top = centerY + 'px';
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];

        // Random direction
        const angle = (Math.PI * 2 * i) / particleCount;
        const velocity = 50 + Math.random() * 50;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;

        particle.style.setProperty('--vx', vx + 'px');
        particle.style.setProperty('--vy', vy + 'px');

        document.body.appendChild(particle);

        // Animate
        particle.animate([
            {
                transform: 'translate(0, 0) scale(1)',
                opacity: 1
            },
            {
                transform: `translate(var(--vx), var(--vy)) scale(0)`,
                opacity: 0
            }
        ], {
            duration: 800,
            easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
        });

        // Remove after animation
        setTimeout(() => particle.remove(), 800);
    }
}

// ========== BUTTON CLICK EFFECTS ==========
function initButtonEffects() {
    document.addEventListener('click', (e) => {
        const button = e.target.closest('button, .btn');
        if (button && !button.disabled) {
            // Ripple effect
            createRipple(e, button);

            // Scale animation
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = '';
            }, 150);
        }
    });
}

function createRipple(event, button) {
    const ripple = document.createElement('span');
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.cssText = `
        position: absolute;
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.6);
        left: ${x}px;
        top: ${y}px;
        pointer-events: none;
        transform: scale(0);
        animation: ripple 0.6s ease-out;
    `;

    // Add ripple animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes ripple {
            to {
                transform: scale(4);
                opacity: 0;
            }
        }
    `;
    if (!document.querySelector('#ripple-style')) {
        style.id = 'ripple-style';
        document.head.appendChild(style);
    }

    button.style.position = 'relative';
    button.style.overflow = 'hidden';
    button.appendChild(ripple);

    setTimeout(() => ripple.remove(), 600);
}

// ========== CARD HOVER EFFECTS ==========
function initCardHoverEffects() {
    document.querySelectorAll('.menu-card, .option-card, .flashcard').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px) scale(1.02)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });
}

// ========== SHIMMER EFFECT ==========
function addShimmerEffect(element) {
    if (element.querySelector('.shimmer')) return;

    const shimmer = document.createElement('div');
    shimmer.className = 'shimmer';
    shimmer.style.cssText = `
        position: absolute;
        top: 0;
        left: -100%;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
        pointer-events: none;
        animation: shimmer 1.5s ease;
    `;

    element.style.position = 'relative';
    element.style.overflow = 'hidden';
    element.appendChild(shimmer);

    setTimeout(() => shimmer.remove(), 1500);
}

// ========== SCROLL ANIMATIONS ==========
function initScrollAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-slide-up');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    // Observe elements
    document.querySelectorAll('.menu-card, .stat-card, .flashcard, .question-card-modern').forEach(el => {
        observer.observe(el);
    });
}

// ========== PAGE TRANSITIONS ==========
function initPageTransitions() {
    // Override showPage function
    const originalShowPage = window.showPage;
    if (originalShowPage) {
        window.showPage = function (pageId) {
            // Fade out current page
            const currentPage = document.querySelector('.page.active');
            if (currentPage) {
                currentPage.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => {
                    originalShowPage(pageId);
                    const newPage = document.querySelector('.page.active');
                    if (newPage) {
                        newPage.style.animation = 'pageTransition 0.5s ease';
                    }
                }, 300);
            } else {
                originalShowPage(pageId);
            }
        };
    }
}

// ========== FLOATING ELEMENTS ==========
function initFloatingElements() {
    document.querySelectorAll('.game-title, .card-icon-wrapper').forEach(el => {
        let offsetY = 0;
        let direction = 1;

        setInterval(() => {
            offsetY += 0.5 * direction;
            if (Math.abs(offsetY) > 10) direction *= -1;
            el.style.transform = `translateY(${offsetY}px)`;
        }, 50);
    });
}

// ========== GLOW EFFECT ON HOVER ==========
function initGlowEffects() {
    document.querySelectorAll('.btn-premium, .card-icon-wrapper').forEach(el => {
        el.addEventListener('mouseenter', () => {
            el.classList.add('animate-glow');
        });
        el.addEventListener('mouseleave', () => {
            el.classList.remove('animate-glow');
        });
    });
}

// ========== SUCCESS/ERROR ANIMATIONS ==========
function enhanceFeedback() {
    // Observe feedback elements
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.classList && node.classList.contains('feedback')) {
                    node.style.animation = 'fadeInScale 0.4s ease';
                    createParticles(node, node.offsetLeft + node.offsetWidth / 2, node.offsetTop);
                }
            });
        });
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// ========== AUTO REFRESH PREMIUM STYLES ==========
function refreshPremiumStyles() {
    // Re-apply premium classes when DOM changes
    const observer = new MutationObserver(() => {
        applyPremiumButtons();
        applyPremiumCards();
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

// Initialize all enhancements
setTimeout(() => {
    initFloatingElements();
    initGlowEffects();
    enhanceFeedback();
    refreshPremiumStyles();
}, 1000);

// Export functions for external use
window.premiumDesign = {
    createParticles,
    addShimmerEffect,
    createRipple,
    applyPremiumButtons,
    applyPremiumCards
};

console.log('%c🚀 Premium Design Ready!', 'font-size: 14px; color: #4facfe; font-weight: bold;');
