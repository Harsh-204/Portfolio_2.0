/* ============================================
   ANIMATIONS — High-Performance Interaction System
   Detects touch devices and adapts accordingly.
   ============================================ */

const Animations = (() => {
  let lenis;
  let isTouch = false;

  function isTouchDevice() {
    return ('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0) ||
           (navigator.msMaxTouchPoints > 0);
  }
  
  function init() {
    isTouch = isTouchDevice();

    // Mark the document for CSS touch-device selectors
    if (isTouch) {
      document.documentElement.classList.add('touch-device');
    }

    // 1. Initialize Lenis for buttery-smooth scrolling
    //    SKIP on touch devices — mobile browsers handle smooth scroll natively
    //    and Lenis can interfere with rubber-banding / momentum
    if (!isTouch && typeof Lenis !== 'undefined') {
      lenis = new Lenis({
        wrapper: document.getElementById('page-content'),
        content: document.getElementById('page-scroll-content'),
        lerp: 0.08,
        smoothWheel: true,
        wheelMultiplier: 1,
      });

      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }
  }

  // 2. Global Staggered Reveals
  function initReveals() {
    const revealElements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      root: document.getElementById('page-content'),
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px"
    });

    revealElements.forEach((el, index) => {
      // Small staggering logic
      el.style.transitionDelay = `${(index % 8) * 0.1}s`;
      observer.observe(el);
    });
  }

  // 3. Vanilla Tilt for Cards and Buttons
  //    SKIP on touch devices — tilt requires a cursor to track
  function initTilt() {
    if (isTouch) return; // No tilt on mobile

    if (typeof VanillaTilt !== 'undefined') {
      VanillaTilt.init(document.querySelectorAll('.experience-card, .certificate-card, .btn-medieval, .project-card, .skill-category'), {
        max: 5,
        speed: 400,
        glare: true,
        "max-glare": 0.05,
        scale: 1.02
      });
    }
  }

  // Called when a new page is rendered to re-initialize scroll and interactions
  function reset() {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    initReveals();
    initTilt();
  }

  return { init, reset };
})();
