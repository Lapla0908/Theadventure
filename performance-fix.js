/* ========================================
   PERFORMANCE FIX
   Optimize JavaScript to reduce lag
   ======================================== */

console.log('%c⚡ Performance Optimization Activated', 'font-size: 14px; color: #4facfe; font-weight: bold;');

// ========== DISABLE HEAVY FEATURES ==========

// Override premium design functions to reduce lag
if (window.premiumDesign) {
    // Disable particle effects (very expensive)
    window.premiumDesign.createParticles = function() {
        // Disabled for performance
    };

    // Disable shimmer effect
    window.premiumDesign.addShimmerEffect = function() {
        // Disabled for performance
    };

    // Keep only simple ripple
    const originalRipple = window.premiumDesign.createRipple;
    window.premiumDesign.createRipple = function(event, button) {
        // Simplified ripple effect
        if (!button) return;

        button.style.transform = 'scale(0.95)';
        setTimeout(() => {
            button.style.transform = '';
        }, 100);
    };
}

// ========== DEBOUNCE UTILITY ==========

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

// ========== THROTTLE UTILITY ==========

function throttle(func, limit) {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// ========== OPTIMIZE EVENT LISTENERS ==========

document.addEventListener('DOMContentLoaded', () => {
    // Remove expensive event listeners
    const removeHeavyListeners = () => {
        // Disable particle effects on clicks
        document.body.removeEventListener('click', createParticlesHandler);

        // Disable 3D tilt effect on mousemove (very expensive)
        document.querySelectorAll('.menu-card, .option-card, .flashcard').forEach(card => {
            const clone = card.cloneNode(true);
            card.parentNode.replaceChild(clone, card);
        });
    };

    setTimeout(removeHeavyListeners, 1000);

    // ========== OPTIMIZE INTERSECTION OBSERVER ==========

    // Disconnect all observers after first load
    if (window.IntersectionObserver) {
        setTimeout(() => {
            // Observers have done their job, disconnect them
            const observers = document.querySelectorAll('[data-observer]');
            observers.forEach(el => {
                if (el._observer) {
                    el._observer.disconnect();
                }
            });
        }, 3000);
    }

    // ========== DISABLE AUTO-REFRESH OBSERVERS ==========

    // Stop the MutationObserver that constantly monitors DOM
    if (window.MutationObserver) {
        // We'll manually apply classes instead of auto-monitoring
        setTimeout(() => {
            // Apply premium classes once
            applyPremiumClassesOptimized();
        }, 500);
    }

    // ========== OPTIMIZE SCROLL HANDLING ==========

    // Throttle scroll events
    const optimizedScroll = throttle(() => {
        // Handle scroll if needed
    }, 200);

    window.addEventListener('scroll', optimizedScroll, { passive: true });

    // ========== OPTIMIZE HOVER EFFECTS ==========

    // Debounce hover effects
    const cards = document.querySelectorAll('.menu-card, .card-premium');
    cards.forEach(card => {
        let hoverTimeout;

        card.addEventListener('mouseenter', () => {
            clearTimeout(hoverTimeout);
            card.style.transform = 'translateY(-4px)';
        });

        card.addEventListener('mouseleave', () => {
            hoverTimeout = setTimeout(() => {
                card.style.transform = '';
            }, 100);
        });
    });

    // ========== DISABLE FLOATING ANIMATIONS ==========

    // Stop initFloatingElements from running
    if (typeof initFloatingElements !== 'undefined') {
        initFloatingElements = function() {
            // Disabled for performance
        };
    }

    // ========== OPTIMIZE BUTTON CLICKS ==========

    // Simpler button feedback
    document.body.addEventListener('click', (e) => {
        const button = e.target.closest('button, .btn');
        if (button && !button.disabled) {
            // Simple scale feedback only
            button.style.transform = 'scale(0.95)';
            setTimeout(() => {
                button.style.transform = '';
            }, 100);
        }
    }, { passive: true });

    // ========== REDUCE VIBRATION FREQUENCY ==========

    // Override vibrateOnAction to reduce frequency
    if (typeof vibrateOnAction !== 'undefined') {
        const originalVibrate = vibrateOnAction;
        let lastVibrate = 0;

        vibrateOnAction = function(pattern) {
            const now = Date.now();
            if (now - lastVibrate < 100) return; // Max 10 vibrations per second
            lastVibrate = now;

            // Reduce vibration intensity
            if (navigator.vibrate) {
                navigator.vibrate(5); // Shorter vibration
            }
        };
    }

    // ========== DISABLE PAGE TRANSITION ANIMATIONS ==========

    // Override showPage to remove fade effects
    if (typeof showPage !== 'undefined') {
        const originalShowPage = showPage;
        showPage = function(pageId) {
            // Call original without animation delays
            const pages = document.querySelectorAll('.page');
            pages.forEach(page => {
                page.style.animation = 'none';
                page.classList.remove('active');
            });

            const targetPage = document.getElementById(pageId);
            if (targetPage) {
                targetPage.classList.add('active');
                window.scrollTo({ top: 0, behavior: 'auto' }); // Instant scroll
            }
        };
    }
});

// ========== SIMPLIFIED PREMIUM CLASS APPLICATION ==========

function applyPremiumClassesOptimized() {
    // Apply premium classes once without observers
    try {
        // Buttons
        document.querySelectorAll('.btn-primary, button[class*="primary"]').forEach(btn => {
            btn.classList.add('btn-premium', 'btn-primary-premium');
        });

        document.querySelectorAll('.btn-secondary, .btn-back').forEach(btn => {
            btn.classList.add('btn-premium', 'btn-secondary-premium');
        });

        document.querySelectorAll('.btn-danger').forEach(btn => {
            btn.classList.add('btn-premium', 'btn-danger-premium');
        });

        // Cards - apply minimal styling
        document.querySelectorAll('.menu-card').forEach(card => {
            card.classList.add('card-premium-applied');
        });
    } catch (e) {
        console.warn('Premium classes application error:', e);
    }
}

// ========== CLEANUP INTERVALS AND TIMERS ==========

// Clear any intervals that might be running
window.addEventListener('load', () => {
    setTimeout(() => {
        // Find and clear floating element intervals
        const highestTimeoutId = setTimeout(() => {}, 0);
        for (let i = 0; i < highestTimeoutId; i++) {
            clearTimeout(i);
        }
    }, 5000);
});

// ========== PERFORMANCE MONITORING ==========

let frameCount = 0;
let lastTime = performance.now();

function monitorFPS() {
    const currentTime = performance.now();
    frameCount++;

    if (currentTime >= lastTime + 1000) {
        const fps = Math.round((frameCount * 1000) / (currentTime - lastTime));

        if (fps < 30) {
            console.warn('⚠️ Low FPS detected:', fps);
            // Enable emergency performance mode
            enableEmergencyMode();
        }

        frameCount = 0;
        lastTime = currentTime;
    }

    requestAnimationFrame(monitorFPS);
}

// Start monitoring after page load
setTimeout(() => {
    requestAnimationFrame(monitorFPS);
}, 3000);

// ========== EMERGENCY PERFORMANCE MODE ==========

let emergencyModeEnabled = false;

function enableEmergencyMode() {
    if (emergencyModeEnabled) return;
    emergencyModeEnabled = true;

    console.warn('🚨 Emergency Performance Mode Enabled');

    // Disable ALL animations
    const style = document.createElement('style');
    style.id = 'emergency-performance';
    style.textContent = `
        * {
            animation: none !important;
            transition: none !important;
        }
        .menu-card:hover,
        .btn-premium:hover,
        .card-premium:hover {
            transform: none !important;
        }
    `;
    document.head.appendChild(style);

    // Remove all event listeners
    const newBody = document.body.cloneNode(true);
    document.body.parentNode.replaceChild(newBody, document.body);
}

// ========== PREVENT MEMORY LEAKS ==========

window.addEventListener('beforeunload', () => {
    // Cleanup
    document.querySelectorAll('.particle, .shimmer, .ripple').forEach(el => el.remove());
});

// ========== OPTIMIZE IMAGES AND RESOURCES ==========

// Lazy load images if any
if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    imageObserver.unobserve(img);
                }
            }
        });
    });

    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// ========== REDUCE REFLOWS AND REPAINTS ==========

// Batch DOM updates
const domUpdateQueue = [];
let rafId = null;

function queueDOMUpdate(callback) {
    domUpdateQueue.push(callback);
    if (!rafId) {
        rafId = requestAnimationFrame(() => {
            const updates = domUpdateQueue.splice(0, domUpdateQueue.length);
            updates.forEach(callback => callback());
            rafId = null;
        });
    }
}

// Export optimization utilities
window.performanceUtils = {
    debounce,
    throttle,
    queueDOMUpdate,
    enableEmergencyMode
};

// ========== DISABLE CONSOLE LOGS IN PRODUCTION ==========

// if (location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
//     console.log = () => {};
//     console.warn = () => {};
// }

console.log('%c✅ Performance Optimization Complete', 'font-size: 14px; color: #4facfe; font-weight: bold;');
console.log('%c📊 FPS Monitoring Active', 'font-size: 12px; color: #28a745;');
