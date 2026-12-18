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
  }

  function goTo(index) {
    const total = slides.length;
    current = (index + total) % total;
    render(current);
  }

  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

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
}

document.querySelectorAll('[data-carousel]').forEach(initCarousel);
