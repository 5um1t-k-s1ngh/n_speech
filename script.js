/* =========================================================
   VoiceBridge — script.js
   General site interactivity (everything except speech demo,
   which lives in speech.js)
   ========================================================= */

(() => {
  'use strict';

  /* ---------------------------------------------------------
     1. THEME TOGGLE (dark/light) — default dark
  --------------------------------------------------------- */
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const body = document.body;

  const applyTheme = (theme) => {
    body.setAttribute('data-theme', theme);
    themeIcon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    themeToggle.setAttribute('aria-pressed', theme === 'light');
    localStorage.setItem('voicebridge-theme', theme);
  };

  // Restore saved preference, default to dark
  const savedTheme = localStorage.getItem('voicebridge-theme') || 'dark';
  applyTheme(savedTheme);

  themeToggle.addEventListener('click', () => {
    const current = body.getAttribute('data-theme');
    applyTheme(current === 'dark' ? 'light' : 'dark');
  });

  /* ---------------------------------------------------------
     2. NAVBAR SCROLL EFFECT + ACTIVE LINK HIGHLIGHT
  --------------------------------------------------------- */
  const nav = document.getElementById('mainNav');
  const navLinks = Array.from(document.querySelectorAll('#navList .nav-link'));
  const sections = navLinks
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);

    // Determine active section (offset accounts for fixed navbar height)
    const offset = 120;
    let currentIndex = 0;
    sections.forEach((sec, i) => {
      if (sec.getBoundingClientRect().top - offset <= 0) currentIndex = i;
    });
    navLinks.forEach((link, i) => link.classList.toggle('active', i === currentIndex));

    // Back to top visibility
    backToTop.classList.toggle('show', window.scrollY > 500);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     3. SMOOTH SCROLLING (with collapse-close on mobile)
  --------------------------------------------------------- */
  const navCollapseEl = document.getElementById('navMenu');
  const bsCollapse = window.bootstrap ? new bootstrap.Collapse(navCollapseEl, { toggle: false }) : null;

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (bsCollapse && navCollapseEl.classList.contains('show')) {
        bsCollapse.hide();
      }
    });
  });

  /* ---------------------------------------------------------
     4. HERO TYPING ANIMATION
  --------------------------------------------------------- */
  const typingEl = document.getElementById('typingText');
  const phrases = ['Accessibility', 'Confidence', 'Independence', 'Inclusion', 'Equal Learning'];
  let phraseIndex = 0, charIndex = 0, deleting = false;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeLoop() {
    if (prefersReducedMotion) {
      typingEl.textContent = phrases[0];
      return; // Skip animation entirely for reduced-motion users
    }

    const current = phrases[phraseIndex];
    if (!deleting) {
      charIndex++;
      typingEl.textContent = current.slice(0, charIndex);
      if (charIndex === current.length) {
        deleting = true;
        setTimeout(typeLoop, 1600);
        return;
      }
    } else {
      charIndex--;
      typingEl.textContent = current.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
      }
    }
    setTimeout(typeLoop, deleting ? 45 : 90);
  }
  typeLoop();

  /* ---------------------------------------------------------
     5. ANIMATED COUNTERS (IntersectionObserver-triggered)
  --------------------------------------------------------- */
  const counters = document.querySelectorAll('.counter');

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10);
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const value = Math.floor(progress * target);
      el.textContent = value;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    };
    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(c => counterObserver.observe(c));

  /* ---------------------------------------------------------
     6. FAQ ACCORDION
  --------------------------------------------------------- */
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // Close all (single-open accordion behaviour)
      document.querySelectorAll('.faq-item').forEach(other => {
        other.classList.remove('open');
        other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------------------------------------------------------
     7. CONTACT FORM VALIDATION
  --------------------------------------------------------- */
  const form = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  const validators = {
    name: (v) => v.trim().length >= 2,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    subject: (v) => v.trim().length >= 3,
    message: (v) => v.trim().length >= 10,
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;

    Object.keys(validators).forEach((field) => {
      const input = form.elements[field];
      const isValid = validators[field](input.value);
      input.classList.toggle('is-invalid', !isValid);
      if (!isValid) valid = false;
    });

    if (valid) {
      formSuccess.hidden = false;
      form.reset();
      form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
      setTimeout(() => { formSuccess.hidden = true; }, 5000);
    } else {
      formSuccess.hidden = true;
    }
  });

  // Live re-validation as the user types (clears red state once fixed)
  Object.keys(validators).forEach((field) => {
    const input = form.elements[field];
    input.addEventListener('input', () => {
      if (validators[field](input.value)) {
        input.classList.remove('is-invalid');
      }
    });
  });

  /* ---------------------------------------------------------
     8. BACK TO TOP BUTTON
  --------------------------------------------------------- */
  const backToTop = document.getElementById('backToTop');
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------------------------------------------------------
     9. LAZY LOADING (for any future <img class="lazy" data-src="">)
  --------------------------------------------------------- */
  const lazyImages = document.querySelectorAll('img.lazy');
  if (lazyImages.length) {
    const imgObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.classList.add('loaded');
          observer.unobserve(img);
        }
      });
    });
    lazyImages.forEach(img => imgObserver.observe(img));
  }

})();
