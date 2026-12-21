// Mobile menu
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });

  // Close menu when a nav link is clicked
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
    });
  });

  // Close menu when clicking outside
  document.addEventListener('click', (e) => {
    if (!navLinks.classList.contains('open')) return;
    const withinNav = navLinks.contains(e.target);
    const withinToggle = menuToggle.contains(e.target);
    if (!withinNav && !withinToggle) {
      navLinks.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open menu');
    }
  });
}

// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Fullscreen image preview
const lightbox = document.querySelector('[data-lightbox]');
const lightboxImg = lightbox ? lightbox.querySelector('[data-lightbox-img]') : null;
const lightboxCaption = lightbox ? lightbox.querySelector('[data-lightbox-caption]') : null;
const lightboxCloseBtn = lightbox ? lightbox.querySelector('.lightbox-close') : null;
let lastFocusedEl = null;

function openLightbox(img) {
  if (!lightbox || !lightboxImg) return;

  lastFocusedEl = document.activeElement;
  const src = img.currentSrc || img.src;
  lightboxImg.src = src;
  lightboxImg.alt = img.alt || '';

  if (lightboxCaption) {
    const figure = img.closest('figure');
    const caption = figure && figure.querySelector('figcaption');
    lightboxCaption.textContent = caption ? caption.textContent.trim() : img.alt || '';
  }

  lightbox.hidden = false;
  document.body.classList.add('lightbox-open');

  if (lightboxCloseBtn) lightboxCloseBtn.focus();
}

function closeLightbox() {
  if (!lightbox || lightbox.hidden) return;

  lightbox.hidden = true;
  if (lightboxImg) lightboxImg.src = '';
  document.body.classList.remove('lightbox-open');

  if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
    lastFocusedEl.focus();
  }
}

if (lightbox) {
  lightbox.querySelectorAll('[data-lightbox-close]').forEach((btn) => {
    btn.addEventListener('click', closeLightbox);
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
    closeLightbox();
  }
});

// Carousel image prefetching
const prefetchedImages = new WeakSet();

function prefetchSlide(slide) {
  if (!slide) return;
  const img = slide.querySelector('img');
  if (!img || prefetchedImages.has(img)) return;

  prefetchedImages.add(img);
  const preloader = new Image();
  preloader.src = img.currentSrc || img.src;
}

function prefetchNeighbors(slides, index) {
  const total = slides.length;
  if (!total) return;
  prefetchSlide(slides[(index + 1) % total]);
  prefetchSlide(slides[(index - 1 + total) % total]);
}

function scheduleAfterLoad(callback) {
  const run = () => {
    if ('requestIdleCallback' in window) {
      requestIdleCallback(callback, { timeout: 2000 });
    } else {
      setTimeout(callback, 800);
    }
  };

  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}

// Screenshot carousels
function initCarousel(carousel) {
  const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
  const prevBtn = carousel.querySelector('[data-carousel-prev]');
  const nextBtn = carousel.querySelector('[data-carousel-next]');
  const dotsContainer = carousel.querySelector('.carousel-dots');

  if (!slides.length || !prevBtn || !nextBtn || !dotsContainer) return;

  let current = slides.findIndex((s) => s.classList.contains('is-active'));
  if (current < 0) current = 0;

  // Build dots
  const dots = slides.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (index === current ? ' is-active' : '');
    dot.setAttribute('aria-label', `Go to screenshot ${index + 1}`);
    dot.addEventListener('click', () => goTo(index));
    dotsContainer.appendChild(dot);
    return dot;
  });

  const counter = carousel.querySelector('[data-carousel-counter]');
  const status = carousel.querySelector('[data-carousel-status]');
  const label = carousel.getAttribute('aria-label') || 'Screenshots';

  function render(index) {
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    dots.forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-current', active ? 'true' : 'false');
    });
    if (counter) counter.textContent = `${index + 1} / ${slides.length}`;
    if (status) status.textContent = `${label}: slide ${index + 1} of ${slides.length}`;
  }

  function goTo(index) {
    const total = slides.length;
    current = (index + total) % total;
    render(current);
    prefetchNeighbors(slides, current);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  // Click screenshot to open fullscreen preview
  slides.forEach((slide) => {
    const img = slide.querySelector('img');
    const trigger = slide.querySelector('.carousel-zoom') || img;
    if (trigger && img) {
      trigger.addEventListener('click', (e) => {
        // Prevent any parent button/default oddities; open lightbox with the image.
        e.preventDefault();
        openLightbox(img);
      });
    }
  });

  // Keyboard support when carousel area is focused
  carousel.setAttribute('tabindex', '0');
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goTo(current - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goTo(current + 1);
    }
  });

  // Basic touch swipe
  let startX = 0;
  let deltaX = 0;
  let tracking = false;

  const viewport = carousel.querySelector('.carousel-viewport');
  if (viewport) {
    viewport.addEventListener('touchstart', (e) => {
      if (!e.changedTouches.length) return;
      startX = e.changedTouches[0].clientX;
      deltaX = 0;
      tracking = true;
    }, { passive: true });

    viewport.addEventListener('touchmove', (e) => {
      if (!tracking || !e.changedTouches.length) return;
      deltaX = e.changedTouches[0].clientX - startX;
    }, { passive: true });

    viewport.addEventListener('touchend', () => {
      if (!tracking) return;
      tracking = false;
      if (Math.abs(deltaX) > 45) {
        if (deltaX < 0) goTo(current + 1);
        else goTo(current - 1);
      }
      deltaX = 0;
    });
  }

  render(current);

  // Warm the next/prev screenshots once the page is idle
  scheduleAfterLoad(() => prefetchNeighbors(slides, current));
}

document.querySelectorAll('[data-carousel]').forEach(initCarousel);

// Scroll reveal (subtle)
const revealItems = Array.from(document.querySelectorAll('.reveal'));
if (revealItems.length) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealItems.forEach((el) => revealObserver.observe(el));
  }
}

// Copy email button
const copyBtn = document.querySelector('[data-copy-email]');
if (copyBtn) {
  const label = copyBtn.querySelector('[data-copy-label]');
  const original = label ? label.textContent : 'Copy email';

  copyBtn.addEventListener('click', async () => {
    const email = copyBtn.getAttribute('data-copy-email') || '';
    if (!email) return;

    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        copied = document.execCommand('copy');
      } catch (_) {
        copied = false;
      }
      document.body.removeChild(ta);
    }

    if (!copied) return;

    copyBtn.classList.add('is-copied');
    if (label) label.textContent = 'Copied';
    window.setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      if (label) label.textContent = original;
    }, 1600);
  });
}
