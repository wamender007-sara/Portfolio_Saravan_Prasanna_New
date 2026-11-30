/**
 * MAIN.JS - Global Interactive Systems
 * Lenis smooth scrolling, custom cursor, rainbow progress,
 * magnetic buttons, mobile drawer, page transitions, and IST live clock.
 */

document.addEventListener('DOMContentLoaded', () => {
  initLenis();
  initCustomCursor();
  initScrollProgress();
  initMobileDrawer();
  initMagneticButtons();
  initPageTransitions();
  initLiveClock();
});

/* 1. Lenis Smooth Scroll */
let lenis = null;
function initLenis() {
  if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1.0,
      touchMultiplier: 2.0
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync with GSAP ScrollTrigger if loaded
    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    }
  }
}

/* 2. Custom Cursor */
function initCustomCursor() {
  const dot = document.querySelector('.custom-cursor-dot');
  const ring = document.querySelector('.custom-cursor-ring');
  if (!dot || !ring || window.matchMedia('(pointer: coarse)').matches) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
  });

  function renderRing() {
    ringX += (mouseX - ringX) * 0.16;
    ringY += (mouseY - ringY) * 0.16;
    ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
    requestAnimationFrame(renderRing);
  }
  renderRing();

  const interactiveElements = 'a, button, input, textarea, select, .bento-item, .stat-card, .glow-card, .filter-chip, [data-magnetic]';
  document.querySelectorAll(interactiveElements).forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  // Dark sections trigger cursor color switch
  const darkSections = document.querySelectorAll('.section-ink, .cobalt-contact-section, .how-it-works-section, .site-footer');
  window.addEventListener('scroll', () => {
    let inDark = false;
    darkSections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= mouseY && rect.bottom >= mouseY) {
        inDark = true;
      }
    });
    document.body.classList.toggle('cursor-dark', inDark);
  }, { passive: true });
}

/* 3. Rainbow Scroll Progress Bar */
function initScrollProgress() {
  const bar = document.getElementById('rainbow-progress');
  const nav = document.querySelector('.site-nav');
  if (!bar) return;

  window.addEventListener('scroll', () => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
    bar.style.width = `${progress}%`;

    if (nav) {
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    }
  }, { passive: true });
}

/* 4. Mobile Full-Screen Navigation Drawer */
function initMobileDrawer() {
  const toggleBtn = document.querySelector('.menu-toggle-btn');
  const drawer = document.querySelector('.mobile-nav-drawer');
  const closeBtn = document.querySelector('.mobile-nav-close');
  const drawerLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !drawer) return;

  function openDrawer() {
    drawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  toggleBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  drawerLinks.forEach((link) => link.addEventListener('click', closeDrawer));
}

/* 5. Magnetic Buttons */
function initMagneticButtons() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const magneticElements = document.querySelectorAll('[data-magnetic], .btn-pill-primary, .btn-pill-lime, .bento-arrow-btn');
  magneticElements.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      el.style.transform = `translate(${x * 0.28}px, ${y * 0.28}px)`;
    });

    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translate(0px, 0px)';
      el.style.transition = 'transform 300ms var(--ease)';
    });

    el.addEventListener('mouseenter', () => {
      el.style.transition = 'none';
    });
  });
}

/* 6. Page Transitions (Shared-element Style Color Wipe) */
function initPageTransitions() {
  const curtain = document.getElementById('page-transition-curtain');
  if (!curtain) return;

  document.querySelectorAll('a[data-transition-color]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http')) return;

      e.preventDefault();
      const color = link.dataset.transitionColor || 'var(--lime)';
      curtain.style.backgroundColor = color;
      curtain.style.transition = 'transform 420ms var(--ease)';
      curtain.style.transform = 'translateY(0%)';

      setTimeout(() => {
        window.location.href = href;
      }, 420);
    });
  });

  // Entrance Wipe Out
  window.addEventListener('pageshow', () => {
    curtain.style.transform = 'translateY(-100%)';
    setTimeout(() => {
      curtain.style.transition = 'none';
      curtain.style.transform = 'translateY(100%)';
    }, 450);
  });
}

/* 7. Live Clock (Coimbatore, India - IST) */
function initLiveClock() {
  const clockEls = document.querySelectorAll('[data-live-clock]');
  if (!clockEls.length) return;

  function updateClock() {
    const now = new Date();
    const options = {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    };
    const timeStr = new Intl.DateTimeFormat('en-GB', options).format(now);
    clockEls.forEach((el) => {
      el.textContent = `${timeStr} IST`;
    });
  }

  updateClock();
  setInterval(updateClock, 1000);
}
