/* ============================================
   MAP — Hotspot interactions, wrapper sizing,
         particle system
   ============================================ */

const MapInteractions = (() => {
  // Location definitions with positions and metadata
  const LOCATIONS = {
    about: {
      label: 'About Me',
      subtitle: 'The Knowledge Kingdom',
      icon: '👤',
      x: 13,
      y: 24,
    },
    skills: {
      label: 'Skills',
      subtitle: 'The Technology Fortress',
      icon: '⚔️',
      x: 76,
      y: 18,
    },
    projects: {
      label: 'Projects',
      subtitle: 'The Innovation Capital',
      icon: '📖',
      x: 48,
      y: 46,
    },
    experience: {
      label: 'Experience',
      subtitle: 'The Harbor City',
      icon: '⚙️',
      x: 18,
      y: 62,
    },
    certificates: {
      label: 'Certificates',
      subtitle: 'The Academy District',
      icon: '🏅',
      x: 78,
      y: 67,
    },
    contact: {
      label: 'Contact',
      subtitle: 'The Grand Gateway',
      icon: '✉️',
      x: 50,
      y: 80,
    },
  };

  let hotspotLayer = null;
  let particleCanvas = null;
  let particleCtx = null;
  let particles = [];
  let animFrameId = null;
  let resizeTimer = null;
  let isTouch = false;

  function isTouchDevice() {
    return ('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0) ||
           (navigator.msMaxTouchPoints > 0);
  }

  function init() {
    hotspotLayer = document.getElementById('hotspot-layer');
    particleCanvas = document.getElementById('particle-canvas');
    isTouch = isTouchDevice();

    sizeMapWrapper();            // Fit wrapper to image
    // Debounce resize to avoid layout thrash
    window.addEventListener('resize', () => {
      if (resizeTimer) cancelAnimationFrame(resizeTimer);
      resizeTimer = requestAnimationFrame(() => {
        sizeMapWrapper();
        resizeCanvas();
      });
    });

    createHotspots();
    initParticles();

    // Skip parallax on touch devices — no mouse to track, saves battery
    if (!isTouch) {
      initParallax();
    }

    // Pause particles when page overlay opens, resume when it closes
    observeOverlay();
  }

  /**
   * Size #map-wrapper to match the image's natural aspect ratio
   * while fitting entirely inside the viewport (contain behavior).
   * The image NEVER gets cropped or scaled beyond natural size.
   */
  function sizeMapWrapper() {
    const img = document.getElementById('map-image');
    const wrapper = document.getElementById('map-wrapper');
    if (!img || !wrapper) return;

    const natW = img.naturalWidth;
    const natH = img.naturalHeight;
    if (!natW || !natH) return;     // image not loaded yet

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const imgRatio = natW / natH;
    const vpRatio = vw / vh;

    let w, h;

    // On portrait mobile (< 768px wide, height > width), fill more width
    // so hotspots are bigger and easier to tap
    if (vw < 768 && vh > vw) {
      w = vw; // Use full viewport width
      h = w / imgRatio;
    } else if (vpRatio > imgRatio) {
      // Viewport is wider than image → fit by height, letterbox sides
      h = Math.min(vh, natH);       // never exceed natural height
      w = h * imgRatio;
    } else {
      // Viewport is taller than image → fit by width, letterbox top/bottom
      w = Math.min(vw, natW);       // never exceed natural width
      h = w / imgRatio;
    }

    wrapper.style.width  = w + 'px';
    wrapper.style.height = h + 'px';
  }

  function createHotspots() {
    Object.entries(LOCATIONS).forEach(([key, loc]) => {
      const hotspot = document.createElement('div');
      hotspot.className = 'hotspot';
      hotspot.dataset.location = key;
      hotspot.setAttribute('role', 'button');
      hotspot.setAttribute('tabindex', '0');
      hotspot.setAttribute('aria-label', `Navigate to ${loc.label} — ${loc.subtitle}`);

      hotspot.innerHTML = `
        <div class="hotspot-click-area"></div>
        <div class="hotspot-glow"></div>
        <div class="hotspot-ring"></div>
        <div class="hotspot-ring-secondary"></div>
        <div class="hotspot-tooltip">
          <span>${loc.label}</span>
        </div>
      `;

      // Click handler
      hotspot.addEventListener('click', () => handleHotspotClick(key));

      // Keyboard support
      hotspot.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleHotspotClick(key);
        }
      });

      hotspotLayer.appendChild(hotspot);
    });
  }

  function handleHotspotClick(locationKey) {
    if (Transitions.getIsTransitioning()) return;

    const loc = LOCATIONS[locationKey];

    // Zoom to the location, then render the page
    Transitions.zoomToLocation(loc.x, loc.y, () => {
      Pages.renderPage(locationKey, loc);
    });

    // Update URL hash
    history.pushState({ location: locationKey }, '', `#${locationKey}`);
  }

  function getLocations() {
    return LOCATIONS;
  }

  // --- Particle System (fireflies/sparkles) ---
  function initParticles() {
    if (!particleCanvas) return;

    resizeCanvas();
    // resize handled by debounced listener in init()

    particleCtx = particleCanvas.getContext('2d');

    // Scale particle count to viewport size — cap for low-end devices
    // Further reduce on touch/mobile to save battery
    const maxParticles = isTouch ? 10 : 50;
    const count = Math.min(Math.floor(window.innerWidth / 25), maxParticles);
    for (let i = 0; i < count; i++) {
      particles.push(createParticle());
    }

    animateParticles();
  }

  function resizeCanvas() {
    if (!particleCanvas) return;
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      size: Math.random() * 2.5 + 0.5,
      speedX: (Math.random() - 0.5) * 0.3,
      speedY: (Math.random() - 0.5) * 0.3 - 0.1,
      opacity: Math.random() * 0.6 + 0.1,
      opacitySpeed: (Math.random() - 0.5) * 0.008,
      hue: Math.random() > 0.7 ? 200 : 45,
      life: Math.random() * 1000,
    };
  }

  function animateParticles() {
    if (!particleCtx) return;

    particleCtx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    particles.forEach((p) => {
      p.x += p.speedX;
      p.y += p.speedY;
      p.opacity += p.opacitySpeed;
      p.life++;

      if (p.opacity <= 0.05 || p.opacity >= 0.7) {
        p.opacitySpeed *= -1;
      }

      if (p.x < -10) p.x = particleCanvas.width + 10;
      if (p.x > particleCanvas.width + 10) p.x = -10;
      if (p.y < -10) p.y = particleCanvas.height + 10;
      if (p.y > particleCanvas.height + 10) p.y = -10;

      particleCtx.beginPath();
      particleCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      particleCtx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${Math.max(0, p.opacity)})`;
      particleCtx.fill();

      if (p.size > 1.5) {
        particleCtx.beginPath();
        particleCtx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        particleCtx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${Math.max(0, p.opacity * 0.15)})`;
        particleCtx.fill();
      }
    });

    animFrameId = requestAnimationFrame(animateParticles);
  }

  // --- Subtle Parallax on Mouse Move ---
  function initParallax() {
    const mapViewport = document.getElementById('map-viewport');
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;

    document.addEventListener('mousemove', (e) => {
      targetX = ((e.clientX / window.innerWidth) - 0.5) * -12;
      targetY = ((e.clientY / window.innerHeight) - 0.5) * -12;
    });

    function updateParallax() {
      currentX += (targetX - currentX) * 0.05;
      currentY += (targetY - currentY) * 0.05;

      const mapContainer = document.getElementById('map-container');
      if (!mapContainer.classList.contains('transitioning')) {
        mapViewport.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }

      requestAnimationFrame(updateParallax);
    }

    updateParallax();
  }

  function pauseParticles() {
    if (animFrameId) {
      cancelAnimationFrame(animFrameId);
      animFrameId = null;
    }
  }

  function resumeParticles() {
    if (!animFrameId) {
      animateParticles();
    }
  }

  // Observe #page-overlay class changes to pause/resume particles
  function observeOverlay() {
    const overlay = document.getElementById('page-overlay');
    if (!overlay) return;

    const observer = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        if (m.target.classList.contains('active')) {
          pauseParticles();
        } else {
          resumeParticles();
        }
      });
    });

    observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
  }

  return { init, getLocations, pauseParticles, resumeParticles, handleHotspotClick, sizeMapWrapper };
})();
