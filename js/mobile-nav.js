/* ============================================
   MOBILE NAV — Fantasy-themed bottom navigation
   Only activates on viewports ≤768px.
   Complements the map — does NOT replace it.
   ============================================ */

const MobileNav = (() => {
  let navEl = null;
  let toggleEl = null;
  let isOpen = false;

  const NAV_ITEMS = [
    { key: 'about',        icon: '👤', label: 'About'   },
    { key: 'skills',       icon: '⚔️', label: 'Skills'  },
    { key: 'projects',     icon: '📖', label: 'Projects'},
    { key: 'experience',   icon: '⚙️', label: 'Work'    },
    { key: 'certificates', icon: '🏅', label: 'Certs'   },
    { key: 'contact',      icon: '✉️', label: 'Contact' },
  ];

  function init() {
    // Only create on narrow viewports
    if (window.innerWidth > 768) return;

    createDOM();
    bindEvents();

    // Also listen for resize to hide/show
    window.addEventListener('resize', onResize);
  }

  function createDOM() {
    // Toggle button
    toggleEl = document.createElement('button');
    toggleEl.className = 'mobile-nav-toggle';
    toggleEl.setAttribute('aria-label', 'Open navigation');
    toggleEl.setAttribute('aria-expanded', 'false');
    toggleEl.innerHTML = '🧭';
    document.body.appendChild(toggleEl);

    // Navigation bar
    navEl = document.createElement('nav');
    navEl.className = 'mobile-nav';
    navEl.setAttribute('aria-label', 'Quick navigation');

    const ul = document.createElement('ul');
    ul.className = 'mobile-nav-items';

    NAV_ITEMS.forEach(item => {
      const btn = document.createElement('button');
      btn.className = 'mobile-nav-item';
      btn.dataset.location = item.key;
      btn.setAttribute('aria-label', `Navigate to ${item.label}`);
      btn.innerHTML = `
        <span class="mobile-nav-item-icon" aria-hidden="true">${item.icon}</span>
        <span class="mobile-nav-item-label">${item.label}</span>
      `;
      ul.appendChild(btn);
    });

    navEl.appendChild(ul);
    document.body.appendChild(navEl);
  }

  function bindEvents() {
    // Toggle open/close
    toggleEl.addEventListener('click', toggle);

    // Navigation item clicks
    navEl.addEventListener('click', (e) => {
      const item = e.target.closest('.mobile-nav-item');
      if (!item) return;

      const key = item.dataset.location;
      if (key && typeof MapInteractions !== 'undefined') {
        close();
        MapInteractions.handleHotspotClick(key);
      }
    });

    // Close nav when page overlay opens
    const observer = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        if (m.target.classList.contains('active')) {
          hide();
        } else {
          show();
        }
      });
    });

    const overlay = document.getElementById('page-overlay');
    if (overlay) {
      observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function toggle() {
    isOpen ? close() : open();
  }

  function open() {
    isOpen = true;
    navEl.classList.add('open');
    toggleEl.classList.add('active');
    toggleEl.setAttribute('aria-expanded', 'true');
    toggleEl.innerHTML = '✕';
  }

  function close() {
    isOpen = false;
    navEl.classList.remove('open');
    toggleEl.classList.remove('active');
    toggleEl.setAttribute('aria-expanded', 'false');
    toggleEl.innerHTML = '🧭';
  }

  /* Hide nav elements entirely (when page overlay is open) */
  function hide() {
    if (toggleEl) toggleEl.style.display = 'none';
    if (navEl) navEl.style.display = 'none';
  }

  /* Show nav elements again */
  function show() {
    if (window.innerWidth > 768) return;
    if (toggleEl) toggleEl.style.display = 'flex';
    if (navEl) navEl.style.display = 'flex';
    close(); // Reset to closed state
  }

  function onResize() {
    if (window.innerWidth > 768) {
      // Destroy on desktop
      if (toggleEl) toggleEl.style.display = 'none';
      if (navEl) navEl.style.display = 'none';
    } else {
      // Show on mobile
      if (!navEl) {
        createDOM();
        bindEvents();
      }
      const overlay = document.getElementById('page-overlay');
      if (!overlay || !overlay.classList.contains('active')) {
        show();
      }
    }
  }

  return { init };
})();
