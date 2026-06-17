/* ============================================
   TRANSITIONS — Smooth zoom & page transitions
   GPU-accelerated, 60fps targeted
   ============================================ */

const Transitions = (() => {
  // Cache DOM references
  let mapViewport = null;
  let pageOverlay = null;
  let backToMap = null;
  let transitionFlash = null;
  let mapDarken = null;
  let isTransitioning = false;

  function init() {
    mapViewport = document.getElementById('map-viewport');
    pageOverlay = document.getElementById('page-overlay');
    backToMap = document.getElementById('back-to-map');
    transitionFlash = document.getElementById('transition-flash');

    // Create the darken overlay once (replaces expensive filter: blur + brightness)
    mapDarken = document.getElementById('map-darken');
    if (!mapDarken) {
      mapDarken = document.createElement('div');
      mapDarken.id = 'map-darken';
      mapDarken.setAttribute('aria-hidden', 'true');
      const mapContainer = document.getElementById('map-container');
      mapContainer.appendChild(mapDarken);
    }
  }

  /**
   * Wait for the next animation frame, then resolve.
   * Chains two rAFs to guarantee the browser has
   * flushed style/layout before we proceed.
   */
  function afterFrame() {
    return new Promise(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  }

  /**
   * rAF-aligned delay — more accurate than setTimeout for
   * aligning with CSS transition durations.
   */
  function waitMs(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Zoom into a location on the map, then reveal the page overlay
   * @param {number} xPercent — horizontal position (0–100)
   * @param {number} yPercent — vertical position (0–100)
   * @param {Function} onPageReady — callback once page area is visible
   */
  async function zoomToLocation(xPercent, yPercent, onPageReady) {
    if (isTransitioning) return;
    isTransitioning = true;

    const mapContainer = document.getElementById('map-container');
    mapContainer.classList.add('transitioning');

    // Set flash origin to the clicked location
    transitionFlash.style.setProperty('--flash-x', xPercent + '%');
    transitionFlash.style.setProperty('--flash-y', yPercent + '%');

    // Calculate transform to zoom into the location
    // We scale up and translate so the clicked point becomes the center
    const scaleAmount = 3.5;
    const translateX = (50 - xPercent) * (scaleAmount - 1) / scaleAmount;
    const translateY = (50 - yPercent) * (scaleAmount - 1) / scaleAmount;

    // Ensure styles are flushed before triggering transitions
    await afterFrame();

    // Phase 1: Zoom into the map (GPU-only: transform + opacity overlay)
    mapViewport.style.transform = `scale(${scaleAmount}) translate3d(${translateX}%, ${translateY}%, 0)`;
    mapDarken.classList.add('active');

    // Trigger the golden flash
    transitionFlash.classList.add('active');

    // Phase 2: After zoom completes, show page overlay
    await waitMs(700);

    transitionFlash.classList.remove('active');
    pageOverlay.classList.add('active');
    backToMap.classList.add('visible');

    if (onPageReady) onPageReady();

    // Allow interactions again after page is visible
    await waitMs(400);
    isTransitioning = false;
  }

  /**
   * Reverse zoom — close page and return to full map view
   * @param {Function} onComplete — callback after map is fully visible
   */
  async function zoomOutToMap(onComplete) {
    if (isTransitioning) return;
    isTransitioning = true;

    // Phase 1: Hide page overlay
    pageOverlay.classList.remove('active');
    backToMap.classList.remove('visible');

    // Phase 2: After page fades, zoom map back out
    await waitMs(600);

    const mapContainer = document.getElementById('map-container');
    mapViewport.style.transform = 'scale(1) translate3d(0, 0, 0)';
    mapDarken.classList.remove('active');

    // Wait for map zoom-out to finish
    await waitMs(800);

    mapContainer.classList.remove('transitioning');
    isTransitioning = false;
    if (onComplete) onComplete();
  }

  function getIsTransitioning() {
    return isTransitioning;
  }

  return { init, zoomToLocation, zoomOutToMap, getIsTransitioning };
})();
