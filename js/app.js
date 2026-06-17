/* ============================================
   APP — Main initialization & routing
   ============================================ */

const App = (() => {
  let currentView = 'map'; // 'map' or location key

  function init() {
    // Show loading screen while map image loads
    const loadingBar = document.querySelector('.loading-bar');
    const loadingText = document.querySelector('.loading-text');
    const loadingScreen = document.getElementById('loading-screen');
    const mapImage = document.getElementById('map-image');
    const loadingTitle = document.querySelector('.loading-title');

    // Set data-text for the GPU-composited glow pseudo-element
    if (loadingTitle) {
      loadingTitle.dataset.text = loadingTitle.textContent;
    }

    // Simulate progressive loading
    let progress = 0;
    const loadingMessages = [
      'Unfurling the ancient map...',
      'Charting the territories...',
      'Lighting the waypoints...',
      'Summoning the fireflies...',
      'The world awaits...',
    ];

    const progressInterval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress > 90) progress = 90; // Wait for actual image load
      loadingBar.style.transform = `scaleX(${progress / 100})`;

      const msgIndex = Math.min(
        Math.floor(progress / 20),
        loadingMessages.length - 1
      );
      loadingText.textContent = loadingMessages[msgIndex];
    }, 200);

    // Wait for map image to fully load
    const onImageReady = () => {
      clearInterval(progressInterval);

      // Complete the bar
      loadingBar.style.transform = 'scaleX(1)';
      loadingText.textContent = loadingMessages[loadingMessages.length - 1];

      // Fade out loading screen
      setTimeout(() => {
        loadingScreen.classList.add('hidden');

        // Initialize modules after map is visible
        Animations.init();
        Transitions.init();
        MapInteractions.init();
        Pages.init();
        if (typeof MobileNav !== 'undefined') MobileNav.init();

        // Handle initial hash route
        handleRoute();

        // Listen for back/forward navigation
        window.addEventListener('popstate', handleRoute);
      }, 600);
    };

    if (mapImage.complete && mapImage.naturalWidth > 0) {
      onImageReady();
    } else {
      mapImage.addEventListener('load', onImageReady);
      mapImage.addEventListener('error', () => {
        loadingText.textContent = 'Map failed to load. Please refresh.';
        clearInterval(progressInterval);
      });
    }

    // Back to map button handler
    document.getElementById('back-to-map').addEventListener('click', navigateToMap);
  }

  function handleRoute() {
    const hash = window.location.hash.replace('#', '');
    const locations = MapInteractions.getLocations();

    if (hash && locations[hash]) {
      // Deep-link to a section
      currentView = hash;
      const loc = locations[hash];
      Transitions.zoomToLocation(loc.x, loc.y, () => {
        Pages.renderPage(hash, loc);
      });
    }
    // else stay on map
  }

  function navigateToMap() {
    if (Transitions.getIsTransitioning()) return;

    Transitions.zoomOutToMap(() => {
      currentView = 'map';
    });

    // Clear hash
    history.pushState({ location: 'map' }, '', window.location.pathname);
  }

  function getCurrentView() {
    return currentView;
  }

  // Boot up
  document.addEventListener('DOMContentLoaded', init);

  return { getCurrentView, navigateToMap };
})();
