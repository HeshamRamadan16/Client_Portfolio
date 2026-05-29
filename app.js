/* ═══════════════════════════════════════════════════════════════
   ESLAM AYMAN — Portfolio JavaScript
   Architecture:
     1. Theme Manager    — light/dark toggle + persistence
     2. Page Router      — SPA-style navigation without reload
     3. Navbar           — sticky scroll + mobile hamburger
     4. Hero Animations  — rotating text
     5. Skill Bars       — intersection-triggered fill animation
     6. Contact Form     — validation + feedback
   ═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─── 1. THEME MANAGER ────────────────────────────────────────── */
const ThemeManager = (() => {
  const ROOT    = document.documentElement;
  const BTN     = document.getElementById('themeToggle');
  const STORAGE = 'ea-theme';

  /** Apply a theme ('dark' | 'light') to the <html> element */
  function apply(theme) {
    ROOT.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE, theme);
  }

  /** Toggle between dark and light */
  function toggle() {
    const current = ROOT.getAttribute('data-theme') || 'dark';
    apply(current === 'dark' ? 'light' : 'dark');
  }

  /** Init: restore saved preference or honour system preference */
  function init() {
    const saved  = localStorage.getItem(STORAGE);
    const system = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    apply(saved || system);
    BTN.addEventListener('click', toggle);
  }

  return { init };
})();


/* ─── 2. PAGE ROUTER ──────────────────────────────────────────── */
const Router = (() => {
  const PAGES   = document.querySelectorAll('.page');
  const LINKS   = document.querySelectorAll('[data-page]');     // nav links + CTA buttons
  let   current = 'home';

  /** Show the requested page and hide all others */
  function navigate(pageId) {
    if (pageId === current) return;

    // Hide current page
    const outgoing = document.getElementById(`page-${current}`);
    if (outgoing) {
      outgoing.classList.remove('active');
    }

    // Show new page
    const incoming = document.getElementById(`page-${pageId}`);
    if (!incoming) return;

    incoming.classList.add('active');
    current = pageId;

    // Scroll to top of new page
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update active state on nav links
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageId);
    });

    // Update browser hash for bookmarking / back-button support
    history.pushState({ page: pageId }, '', `#${pageId}`);

    // Trigger skill bar animations when skills page is shown
    if (pageId === 'skills') SkillBars.animate();

    // Close mobile menu on navigation
    Navbar.closeMenu();
  }

  /** Bind click handlers to all elements carrying [data-page] */
  function bindLinks() {
    LINKS.forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigate(el.dataset.page);
      });
    });
  }

  /** Handle browser back/forward */
  function handlePopState() {
    const hash = location.hash.replace('#', '') || 'home';
    navigate(hash);
  }

  function init() {
    bindLinks();
    window.addEventListener('popstate', handlePopState);

    // On first load, respect URL hash
    const initialPage = location.hash.replace('#', '') || 'home';
    if (initialPage !== 'home') {
      navigate(initialPage);
    } else {
      // Ensure home is active and hash is set
      history.replaceState({ page: 'home' }, '', '#home');
    }
  }

  return { init, navigate };
})();


/* ─── 3. NAVBAR ───────────────────────────────────────────────── */
const Navbar = (() => {
  const NAV        = document.getElementById('navbar');
  const HAMBURGER  = document.getElementById('hamburger');
  const NAV_LINKS  = document.getElementById('navLinks');
  let   menuOpen   = false;

  /** Add a shadow / background boost when user scrolls */
  function handleScroll() {
    NAV.style.borderBottomColor = window.scrollY > 10
      ? 'var(--border-hover)'
      : 'var(--border)';
  }

  /** Toggle the mobile menu */
  function toggleMenu() {
    menuOpen = !menuOpen;
    NAV_LINKS.classList.toggle('open', menuOpen);
    HAMBURGER.classList.toggle('open', menuOpen);
    HAMBURGER.setAttribute('aria-expanded', menuOpen);
  }

  /** Close mobile menu (called by Router on navigation) */
  function closeMenu() {
    menuOpen = false;
    NAV_LINKS.classList.remove('open');
    HAMBURGER.classList.remove('open');
    HAMBURGER.setAttribute('aria-expanded', false);
  }

  function init() {
    window.addEventListener('scroll', handleScroll, { passive: true });
    HAMBURGER.addEventListener('click', toggleMenu);

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (menuOpen && !NAV.contains(e.target)) closeMenu();
    });
  }

  return { init, closeMenu };
})();


/* ─── 4. HERO ROTATING TEXT ───────────────────────────────────── */
const RotatingText = (() => {
  const EL     = document.getElementById('rotatingText');
  const WORDS  = [
    'Cybersecurity Enthusiast',
    'Automation Developer',
    'Embedded Systems Builder',
    'Penetration Tester (in progress)',
    'Python Freelancer',
    'Technical Educator',
  ];
  let index = 0;

  function cycle() {
    if (!EL) return;

    // Fade out
    EL.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    EL.style.opacity    = '0';
    EL.style.transform  = 'translateY(-8px)';

    setTimeout(() => {
      index = (index + 1) % WORDS.length;
      EL.textContent = WORDS[index];

      // Fade in
      EL.style.transform = 'translateY(8px)';
      requestAnimationFrame(() => {
        EL.style.opacity   = '1';
        EL.style.transform = 'translateY(0)';
      });
    }, 380);
  }

  function init() {
    if (!EL) return;
    setInterval(cycle, 2800);
  }

  return { init };
})();


/* ─── 5. SKILL BARS ───────────────────────────────────────────── */
const SkillBars = (() => {
  let animated = false;

  /** Trigger the CSS width transition by ensuring .page.active is set */
  function animate() {
    if (animated) return;
    animated = true;

    // Small delay so the page transition completes first
    setTimeout(() => {
      document.querySelectorAll('.bar-fill').forEach(bar => {
        // Re-apply the target width to re-trigger the transition
        const pct = bar.style.getPropertyValue('--pct');
        bar.style.width = '0';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.width = pct;
          });
        });
      });
    }, 120);
  }

  return { animate };
})();


/* ─── 6. CONTACT FORM ─────────────────────────────────────────── */
const ContactForm = (() => {
  const FORM = document.getElementById('contactForm');
  const NOTE = document.getElementById('formNote');

  /** Very light client-side validation */
  function validate(name, email, message) {
    if (!name.trim())    return 'Please enter your name.';
    if (!email.trim())   return 'Please enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email.';
    if (!message.trim()) return 'Please write a message.';
    return null;
  }

  function setNote(text, isError = false) {
    NOTE.textContent  = text;
    NOTE.style.color  = isError ? 'var(--red)' : 'var(--accent)';
  }

  function handleSubmit(e) {
    e.preventDefault();

    const name    = document.getElementById('cf-name').value;
    const email   = document.getElementById('cf-email').value;
    const message = document.getElementById('cf-msg').value;
    const error   = validate(name, email, message);

    if (error) {
      setNote(error, true);
      return;
    }

    // Simulate async send (replace with real API call as needed)
    const btn  = FORM.querySelector('.form-submit');
    const text = btn.querySelector('.btn-text');
    btn.disabled   = true;
    text.textContent = 'Sending…';

    setTimeout(() => {
      setNote('✓ Message sent! I\'ll get back to you shortly.');
      FORM.reset();
      btn.disabled     = false;
      text.textContent = 'Send Message';
    }, 1400);
  }

  function init() {
    if (!FORM) return;
    FORM.addEventListener('submit', handleSubmit);

    // Clear note on any input interaction
    FORM.querySelectorAll('input, textarea').forEach(el => {
      el.addEventListener('input', () => { NOTE.textContent = ''; });
    });
  }

  return { init };
})();


/* ─── 7. SUBTLE SCROLL REVEAL ─────────────────────────────────── */
const ScrollReveal = (() => {
  const TARGETS = [
    '.tl-item', '.proj-card', '.skill-category',
    '.edu-card', '.contact-item', '.soft-item', '.fact'
  ];

  function init() {
    const allEls = document.querySelectorAll(TARGETS.join(', '));

    if (!('IntersectionObserver' in window)) return; // fallback: just show

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    allEls.forEach((el, i) => {
      // Stagger by element index within its parent
      el.style.setProperty('--reveal-delay', `${(i % 8) * 60}ms`);
      observer.observe(el);
    });
  }

  return { init };
})();


/* ─── 8. BOOT ─────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  ThemeManager.init();
  Navbar.init();
  Router.init();
  RotatingText.init();
  ContactForm.init();
  ScrollReveal.init();
});
