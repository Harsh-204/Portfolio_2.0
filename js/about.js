/* ============================================
   ABOUT — Scroll reveals and interactive behaviours
   ============================================ */

const AboutPage = (() => {
  let scrollRoot = null;   // #page-content (the scrollable container)
  let observer = null;

  /* ---- Initialise (called after HTML is injected) ---- */
  function init() {
    scrollRoot = document.getElementById('page-content');
    if (!scrollRoot) return;

    initScrollReveal();
  }

  /* ---- Cleanup (called when leaving the page) ---- */
  function destroy() {
    if (observer) { observer.disconnect(); observer = null; }
    scrollRoot = null;
  }


  /* =============================================
     SCROLL REVEAL  — IntersectionObserver
     Uses #page-content as root (not viewport)
     ============================================= */

  function initScrollReveal() {
    // Handled globally by Animations.js now
  }


  return { init, destroy };
})();
