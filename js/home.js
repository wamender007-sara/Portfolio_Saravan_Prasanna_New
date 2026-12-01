/**
 * HOME.JS - Homepage Motion & Interactivity
 * Preloader counter, GSAP hero reveals, scroll-filled statement,
 * bento filter chips, and 3D card tilt.
 */

document.addEventListener('DOMContentLoaded', () => {
  initPreloader();
  initScrollFilledStatement();
  initBentoFilters();
  initCard3DTilt();
  initHeroMotion();
});

/* 1. Preloader Counter (0 to 100%) */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const counterEl = document.querySelector('.preloader-counter');
  const barEl = document.querySelector('.preloader-bar');
  if (!preloader || !counterEl) return;

  // Check if session already showed preloader
  if (sessionStorage.getItem('saravan_preloaded')) {
    preloader.style.display = 'none';
    return;
  }

  let count = 0;
  const duration = 1200; // ms
  const startTime = performance.now();

  function updateCount(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Smooth easeOutExpo
    const easeProgress = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    count = Math.floor(easeProgress * 100);

    counterEl.textContent = `${count}%`;
    if (barEl) barEl.style.width = `${count}%`;

    if (progress < 1) {
      requestAnimationFrame(updateCount);
    } else {
      counterEl.textContent = '100%';
      setTimeout(() => {
        preloader.classList.add('is-loaded');
        sessionStorage.setItem('saravan_preloaded', 'true');
      }, 250);
    }
  }

  requestAnimationFrame(updateCount);
}

/* 2. GSAP Hero Motion & Blob Parallax */
function initHeroMotion() {
  if (typeof gsap === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const blobs = document.querySelectorAll('.hero-blob');
  const portraitBackdrop = document.querySelector('.hero-portrait-backdrop');

  window.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 40;
    const y = (e.clientY / window.innerHeight - 0.5) * 40;

    blobs.forEach((b, i) => {
      const factor = (i + 1) * 0.7;
      gsap.to(b, {
        x: x * factor,
        y: y * factor,
        duration: 1.5,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    });

    if (portraitBackdrop) {
      gsap.to(portraitBackdrop, {
        x: x * -0.45,
        y: y * -0.35,
        duration: 1.8,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }
  });

  // Reveal Headline elements
  if (typeof ScrollTrigger !== 'undefined') {
    gsap.from('.hero-title', {
      opacity: 0,
      y: 40,
      duration: 1.1,
      ease: 'power3.out',
      delay: 0.3
    });

    gsap.from('.hero-lead', {
      opacity: 0,
      y: 30,
      duration: 1.0,
      ease: 'power3.out',
      delay: 0.5
    });

    gsap.from('.hero-ctas', {
      opacity: 0,
      y: 20,
      duration: 0.9,
      ease: 'power3.out',
      delay: 0.7
    });
  }
}

/* 3. Scroll-Filled Typographic About Statement */
function initScrollFilledStatement() {
  const statement = document.querySelector('.scroll-text-statement');
  if (!statement) return;

  // Split text into word spans
  const words = statement.textContent.trim().split(/\s+/);
  statement.innerHTML = '';
  
  const spanList = [];
  words.forEach((w) => {
    const span = document.createElement('span');
    span.className = 'scroll-word';
    span.textContent = `${w} `;
    statement.appendChild(span);
    spanList.push(span);
  });

  function updateWords() {
    const rect = statement.getBoundingClientRect();
    const vh = window.innerHeight;

    // Active range: when statement enters middle of screen
    const start = vh * 0.85;
    const end = vh * 0.20;
    const totalDist = start - end;
    const currentDist = start - rect.top;
    const progress = Math.min(Math.max(currentDist / totalDist, 0), 1);

    const activeIndex = Math.floor(progress * spanList.length);
    spanList.forEach((span, i) => {
      span.classList.toggle('is-active', i <= activeIndex);
    });
  }

  window.addEventListener('scroll', updateWords, { passive: true });
  updateWords();
}

/* 4. Bento Project Filter Bar */
function initBentoFilters() {
  const filterChips = document.querySelectorAll('.filter-chip');
  const bentoItems = document.querySelectorAll('.bento-item');
  if (!filterChips.length || !bentoItems.length) return;

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      filterChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      const filter = chip.dataset.filter || 'all';

      bentoItems.forEach((item) => {
        const categories = (item.dataset.category || '').toLowerCase().split(' ');
        const matches = filter === 'all' || categories.includes(filter.toLowerCase());

        if (matches) {
          item.style.display = 'flex';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'translateY(0px)';
          }, 40);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'translateY(16px)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 240);
        }
      });
    });
  });
}

/* 5. 3D Card Tilt on Hover */
function initCard3DTilt() {
  if (window.matchMedia('(pointer: coarse)').matches) return;

  const tiltCards = document.querySelectorAll('.stat-card, .bento-item, .glow-card, .approach-card');
  tiltCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -6; // max 6 deg
      const rotateY = ((x - centerX) / centerX) * 6;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
      card.style.transition = 'transform 450ms var(--ease)';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });
}
