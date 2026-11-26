/**
 * Imobiliária Marques - Main JavaScript
 * Handles: Mobile menu, Form submission, Scroll effects, Animations
 */

(function() {
  'use strict';

  // ========================================
  // DOM Elements
  // ========================================
  const header = document.querySelector('.header');
  const menuToggle = document.getElementById('mobile-menu');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');
  const leadForm = document.getElementById('lead-form');
  const submitBtn = document.getElementById('submit-btn');
  const formSuccess = document.getElementById('form-sucesso');
  const telefoneInput = document.getElementById('telefone');
  const formFields = document.querySelectorAll('.form-input');

  // ========================================
  // Mobile Menu
  // ========================================
  function initMobileMenu() {
    if (!menuToggle || !navMenu) return;

    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('active');
      document.body.style.overflow = isExpanded ? '' : 'hidden';
    });

    // Close menu when clicking on a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navMenu.classList.contains('active')) {
        menuToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
        menuToggle.focus();
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active') &&
          !navMenu.contains(e.target) &&
          !menuToggle.contains(e.target)) {
        menuToggle.setAttribute('aria-expanded', 'false');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }

  // ========================================
  // Header Scroll Effect
  // ========================================
  function initHeaderScroll() {
    if (!header) return;

    let lastScroll = 0;
    const threshold = 50;

    function handleScroll() {
      const currentScroll = window.scrollY;

      if (currentScroll > threshold) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }

      lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Initial check
  }

  // ========================================
  // Phone Mask
  // ========================================
  function initPhoneMask() {
    if (!telefoneInput) return;

    telefoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 11) value = value.slice(0, 11);

      if (value.length > 10) {
        // (11) 99999-9999
        value = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      } else if (value.length > 6) {
        // (11) 9999-9999
        value = value.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
      } else if (value.length > 2) {
        // (11) 99999
        value = value.replace(/(\d{2})(\d{0,5})/, '($1) $2');
      } else if (value.length > 0) {
        // (11
        value = value.replace(/(\d{0,2})/, '($1');
      }

      e.target.value = value;
    });

    // Prevent non-numeric input
    telefoneInput.addEventListener('keydown', (e) => {
      const allowedKeys = ['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Home', 'End'];
      if (allowedKeys.includes(e.key)) return;
      if (e.ctrlKey || e.metaKey) return; // Allow copy/paste
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    });
  }

  // ========================================
  // Form Validation & Submission (WhatsApp)
  // ========================================
  function initFormHandling() {
    if (!leadForm) return;

    // Real-time validation feedback
    formFields.forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) {
          validateField(field);
        }
      });
    });

    // LGPD checkbox validation
    const lgpdCheckbox = document.getElementById('lgpd');
    if (lgpdCheckbox) {
      lgpdCheckbox.addEventListener('change', () => {
        const wrapper = lgpdCheckbox.closest('.form-consent');
        if (lgpdCheckbox.checked) {
          wrapper?.classList.remove('error');
        }
      });
    }

    leadForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      // Validate all fields before submitting
      let isValid = true;
      formFields.forEach(field => {
        if (!validateField(field)) {
          isValid = false;
        }
      });

      // Check LGPD checkbox
      if (lgpdCheckbox && !lgpdCheckbox.checked) {
        lgpdCheckbox.parentElement.classList.add('error');
        isValid = false;
      }

      if (!isValid) {
        // Focus first invalid field
        const firstInvalid = leadForm.querySelector('.error input, .error select, .error textarea');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      // Valid form - open WhatsApp with pre-filled message
      await submitToWhatsApp();
    });
  }

  function validateField(field) {
    const value = field.value.trim();
    const fieldWrapper = field.closest('.form-field');
    let isValid = true;
    let message = '';

    // Remove existing error
    fieldWrapper?.classList.remove('error');
    const existingError = fieldWrapper?.querySelector('.field-error');
    if (existingError) existingError.remove();

    // Required check
    if (field.hasAttribute('required') && !value) {
      isValid = false;
      message = 'Este campo é obrigatório';
    }

    // Email validation
    if (isValid && field.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        message = 'Digite um e-mail válido';
      }
    }

    // Phone validation (Brazilian format)
    if (isValid && field.type === 'tel' && value) {
      const digits = value.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 11) {
        isValid = false;
        message = 'Digite um WhatsApp válido com DDD';
      }
    }

    // Name validation (at least 2 words)
    if (isValid && field.name === 'nome' && value) {
      const words = value.split(/\s+/).filter(w => w.length > 0);
      if (words.length < 2) {
        isValid = false;
        message = 'Digite seu nome completo';
      }
    }

    if (!isValid) {
      fieldWrapper?.classList.add('error');
      const errorEl = document.createElement('span');
      errorEl.className = 'field-error';
      errorEl.textContent = message;
      errorEl.style.cssText = 'font-size: var(--text-xs); color: var(--color-error); margin-top: var(--space-1); display: block;';
      fieldWrapper?.appendChild(errorEl);
    }

    return isValid;
  }

  async function submitToWhatsApp() {
    const formData = new FormData(leadForm);
    const data = Object.fromEntries(formData.entries());

    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    try {
      // Build WhatsApp message
      const msg = formatWhatsAppMessage(data);
      const whatsappUrl = `https://wa.me/5591999999999?text=${encodeURIComponent(msg)}`;

      // Show success message (form stays visible)
      formSuccess.style.display = 'flex';
      formSuccess.style.animation = 'slideUp 0.4s ease';

      // Track conversion
      if (typeof gtag !== 'undefined') {
        gtag('event', 'generate_lead', {
          event_category: 'engagement',
          event_label: 'captacao_form'
        });
      }

      // Open WhatsApp after short delay
      setTimeout(() => {
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }, 500);

      // Reset form after delay
      setTimeout(() => {
        leadForm.reset();
        formFields.forEach(field => {
          const wrapper = field.closest('.form-field');
          wrapper?.classList.remove('has-value');
        });
        const lgpdWrapper = document.getElementById('lgpd')?.closest('.form-consent');
        lgpdWrapper?.classList.remove('error');

        // Hide success message after 5 seconds
        setTimeout(() => {
          formSuccess.style.display = 'none';
          formSuccess.style.animation = '';
        }, 5000);
      }, 1000);

    } catch (error) {
      console.error('WhatsApp redirect error:', error);
      showFormError('Erro ao abrir WhatsApp. Tente novamente.');
    } finally {
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
    }
  }

  function formatWhatsAppMessage(data) {
    const msg = `Olá! Me chamo ${data.nome} e tenho interesse nos imóveis da Imobiliária Marques. Gostaria de saber mais sobre as opções disponíveis.

Meu e-mail: ${data.email}
Meu WhatsApp: ${data.telefone}

Aguardo retorno, obrigado!`;

    return msg;
  }

  function showFormError(message) {
    // Create temporary error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'form-error-toast';
    errorDiv.textContent = message;
    errorDiv.style.cssText = `
      position: fixed;
      bottom: var(--space-6);
      left: 50%;
      transform: translateX(-50%);
      background: var(--color-error);
      color: white;
      padding: var(--space-3) var(--space-6);
      border-radius: var(--radius-md);
      box-shadow: var(--shadow-lg);
      z-index: var(--z-toast);
      animation: slideUp 0.3s ease;
    `;

    document.body.appendChild(errorDiv);

    setTimeout(() => {
      errorDiv.style.animation = 'slideUp 0.3s ease reverse';
      setTimeout(() => errorDiv.remove(), 300);
    }, 4000);
  }

  // ========================================
  // LGPD Checkbox Validation
  // ========================================
  function initLGPDValidation() {
    const lgpdCheckbox = document.getElementById('lgpd');
    if (!lgpdCheckbox) return;

    lgpdCheckbox.addEventListener('change', () => {
      const wrapper = lgpdCheckbox.closest('.form-consent');
      if (lgpdCheckbox.checked) {
        wrapper?.classList.remove('error');
      }
    });
  }

  // ========================================
  // Scroll Animations (IntersectionObserver)
  // ========================================
  function initScrollAnimations() {
    const animatedElements = document.querySelectorAll(
      '.section-header, .service-card, .value-card, .historia-highlights li, .historia-content, .historia-image, .compromisso-content, .compromisso-image, .cta-content'
    );

    if (!animatedElements.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          // Stagger animation
          setTimeout(() => {
            entry.target.classList.add('animate-in');
          }, index * 80);
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });

    animatedElements.forEach(el => observer.observe(el));
  }

  // ========================================
  // Smooth Scroll for Anchor Links
  // ========================================
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          const headerHeight = header?.offsetHeight || 0;
          const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });

          // Update URL without scrolling
          history.pushState(null, '', targetId);
        }
      });
    });
  }

  // ========================================
  // Service Card Hover Effect (Touch friendly)
  // ========================================
  function initServiceCards() {
    const cards = document.querySelectorAll('.service-card');

    cards.forEach(card => {
      // Add keyboard support
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          card.click();
        }
      });

      // Touch devices: tap to toggle hover state
      let touchTimeout;
      card.addEventListener('touchstart', () => {
        clearTimeout(touchTimeout);
        card.classList.add('hovered');
      }, { passive: true });

      card.addEventListener('touchend', () => {
        touchTimeout = setTimeout(() => {
          card.classList.remove('hovered');
        }, 500);
      }, { passive: true });
    });
  }

  // ========================================
  // Form Field Focus Enhancement
  // ========================================
  function initFormEnhancements() {
    formFields.forEach(field => {
      const wrapper = field.closest('.form-field');
      if (!wrapper) return;

      field.addEventListener('focus', () => {
        wrapper.classList.add('focused');
      });

      field.addEventListener('blur', () => {
        wrapper.classList.remove('focused');
        if (field.value.trim()) {
          wrapper.classList.add('has-value');
        } else {
          wrapper.classList.remove('has-value');
        }
      });

      // Initial check
      if (field.value.trim()) {
        wrapper.classList.add('has-value');
      }
    });
  }

  // ========================================
  // Initialize All
  // ========================================
  function init() {
    // Wait for DOM ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMobileMenu();
    initHeaderScroll();
    initPhoneMask();
    initFormHandling();
    initLGPDValidation();
    initScrollAnimations();
    initSmoothScroll();
    initServiceCards();
    initFormEnhancements();

    // Add CSS for dynamic classes
    addDynamicStyles();
  }

  function addDynamicStyles() {
    const style = document.createElement('style');
    style.textContent = `
      /* Form field states */
      .form-field.focused .form-input {
        border-color: var(--color-emerald);
        box-shadow: 0 0 0 4px rgba(26, 92, 56, 0.1);
      }

      .form-field.has-value .form-label {
        color: var(--color-emerald);
      }

      .form-field.error .form-input {
        border-color: var(--color-error);
        box-shadow: 0 0 0 4px rgba(192, 57, 43, 0.1);
      }

      .form-consent.error .form-checkbox-label::before {
        border-color: var(--color-error);
      }

      /* Service card hovered state for touch */
      .service-card.hovered {
        border-color: var(--color-emerald);
        box-shadow: var(--shadow-lg);
        transform: translateY(-8px);
      }

      /* Toast animation */
      @keyframes slideUp {
        from { opacity: 0; transform: translateX(-50%) translateY(20px); }
        to { opacity: 1; transform: translateX(-50%) translateY(0); }
      }

      /* Reduced motion */
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
          scroll-behavior: auto !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  // Start initialization
  init();
})();