/* ========================================
   BALANCED INITIALIZATION
   Optimize premium effects for smooth performance
   ======================================== */

console.log('%c⚡ Balanced Mode Activated - Premium + Performance', 'font-size: 14px; color: #4facfe; font-weight: bold; background: linear-gradient(135deg, #667eea, #764ba2); padding: 8px 16px; border-radius: 8px; color: white;');

// ========== OPTIMIZE PARTICLE EFFECTS ==========

// Reduce particle count and frequency
let lastParticleTime = 0;
const PARTICLE_COOLDOWN = 500; // ms between particle effects

if (window.premiumDesign && window.premiumDesign.createParticles) {
    const originalCreateParticles = window.premiumDesign.createParticles;

    window.premiumDesign.createParticles = function(element, x, y) {
        const now = Date.now();
        if (now - lastParticleTime < PARTICLE_COOLDOWN) {
            // Skip if too frequent
            return;
        }
        lastParticleTime = now;

        // Create fewer particles
        const rect = element.getBoundingClientRect();
        const centerX = x || rect.left + rect.width / 2;
        const centerY = y || rect.top + rect.height / 2;

        const particleCount = 4; // Reduced from 8
        const colors = ['#667eea', '#764ba2', '#f093fb', '#ffffff'];

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.cssText = `
                position: fixed;
                left: ${centerX}px;
                top: ${centerY}px;
                width: 4px;
                height: 4px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                border-radius: 50%;
                pointer-events: none;
                z-index: 9999;
            `;

            document.body.appendChild(particle);

            // Animate with Web Animations API (more performant)
            const angle = (Math.PI * 2 * i) / particleCount;
            const distance = 40 + Math.random() * 30; // Reduced distance
            const vx = Math.cos(angle) * distance;
            const vy = Math.sin(angle) * distance;

            particle.animate([
                { transform: 'translate(0, 0) scale(1)', opacity: 1 },
                { transform: `translate(${vx}px, ${vy}px) scale(0)`, opacity: 0 }
            ], {
                duration: 600, // Faster animation
                easing: 'cubic-bezier(0.4, 0, 0.2, 1)'
            });

            // Cleanup
            setTimeout(() => particle.remove(), 600);
        }
    };
}

// ========== OPTIMIZE SHIMMER EFFECT ==========

let lastShimmerTime = 0;
const SHIMMER_COOLDOWN = 1000;

if (window.premiumDesign && window.premiumDesign.addShimmerEffect) {
    window.premiumDesign.addShimmerEffect = function(element) {
        const now = Date.now();
        if (now - lastShimmerTime < SHIMMER_COOLDOWN) return;
        lastShimmerTime = now;

        if (element.querySelector('.shimmer')) return;

        const shimmer = document.createElement('div');
        shimmer.className = 'shimmer';
        shimmer.style.cssText = `
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
            pointer-events: none;
            animation: shimmer 1s ease;
        `;

        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(shimmer);

        setTimeout(() => shimmer.remove(), 1000);
    };
}

// ========== OPTIMIZE RIPPLE EFFECT ==========

if (window.premiumDesign && window.premiumDesign.createRipple) {
    window.premiumDesign.createRipple = function(event, button) {
        if (!button) return;

        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.8; // Smaller ripple
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            width: ${size}px;
            height: ${size}px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.5);
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
            transform: scale(0);
            animation: ripple 0.5s ease-out;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 500);
    };
}

// ========== OPTIMIZE 3D TILT EFFECT ==========

document.addEventListener('DOMContentLoaded', () => {
    // Use throttled mousemove for 3D effect
    const cards = document.querySelectorAll('.menu-card, .option-card');

    cards.forEach(card => {
        let rafId = null;

        card.addEventListener('mousemove', (e) => {
            if (rafId) return; // Skip if already processing

            rafId = requestAnimationFrame(() => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                // Reduced rotation angle
                const rotateX = (y - centerY) / 30; // Reduced from 20
                const rotateY = (centerX - x) / 30;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;

                rafId = null;
            });
        });

        card.addEventListener('mouseleave', () => {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
            card.style.transform = '';
        });
    });

    // ========== OPTIMIZE FLOATING ELEMENTS ==========

    // Use CSS animations instead of JS intervals
    document.querySelectorAll('.game-title, .card-icon-wrapper').forEach(el => {
        el.classList.add('animate-float');
    });

    // ========== SMART ANIMATION PAUSING ==========

    // Pause animations when tab not visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Pause heavy animations
            document.body.style.animationPlayState = 'paused';
        } else {
            // Resume animations
            document.body.style.animationPlayState = 'running';
        }
    });

    // ========== OPTIMIZE SCROLL ANIMATIONS ==========

    // Use single intersection observer with larger threshold
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.2, // Increased from 0.1
            rootMargin: '0px 0px -100px 0px' // Start animation earlier
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-slide-up');
                    observer.unobserve(entry.target); // Stop observing after animation
                }
            });
        }, observerOptions);

        // Observe elements
        document.querySelectorAll('.menu-card, .stat-card, .question-card-modern').forEach(el => {
            observer.observe(el);
        });

        // Auto-cleanup after 5 seconds
        setTimeout(() => observer.disconnect(), 5000);
    }

    // ========== DEBOUNCE RESIZE EVENTS ==========

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Re-apply premium classes if needed
            if (window.premiumDesign && window.premiumDesign.applyPremiumButtons) {
                window.premiumDesign.applyPremiumButtons();
            }
        }, 250);
    });

    // ========== OPTIMIZE BUTTON FEEDBACK ==========

    // Simple scale feedback instead of complex ripple for every click
    document.body.addEventListener('click', (e) => {
        const button = e.target.closest('button, .btn');
        if (button && !button.disabled) {
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = '';
            }, 150);
        }
    }, { passive: true });
});

// ========== PERFORMANCE MONITORING (LIGHT) ==========

let frameCount = 0;
let lastCheck = Date.now();
let lowFPSWarned = false;

function checkPerformance() {
    frameCount++;

    const now = Date.now();
    if (now - lastCheck >= 2000) { // Check every 2 seconds
        const fps = Math.round((frameCount * 1000) / (now - lastCheck));

        if (fps < 30 && !lowFPSWarned) {
            console.warn('⚠️ Low FPS detected:', fps, '- Consider reducing effects');
            lowFPSWarned = true;
        }

        frameCount = 0;
        lastCheck = now;
    }

    requestAnimationFrame(checkPerformance);
}

// Start monitoring after page is ready
setTimeout(() => {
    requestAnimationFrame(checkPerformance);
}, 2000);

// ========== CLEANUP ON UNLOAD ==========

window.addEventListener('beforeunload', () => {
    // Remove particles
    document.querySelectorAll('.particle, .shimmer, .ripple').forEach(el => el.remove());

    // Cancel animation frames
    if (window.rafId) cancelAnimationFrame(window.rafId);
});

console.log('%c✅ Balanced Mode Ready - Enjoy smooth premium experience!', 'font-size: 12px; color: #28a745; font-weight: bold;');
