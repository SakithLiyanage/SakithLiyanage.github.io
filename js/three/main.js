import { initHeroScene } from './heroScene.js';
import { initDepthCards } from './tilt3D.js';

// 1. Boot Scroll-Choreographed Hero WebGL Scene immediately
const heroCanvas = document.getElementById('three-bg-canvas');
const heroController = initHeroScene(heroCanvas);

// 2. Boot 3D Depth Perspective Cards on fine-pointer desktops
const depthController = initDepthCards();

// 3. Lazy-load Tech-Stack 3D Constellation when approaching #tech-skills
const techStage = document.getElementById('threeTechStage');
let techController = null;
let techLoaded = false;

async function bootTechStack() {
  if (techLoaded || !techStage) return;
  techLoaded = true;
  try {
    const { initTechStackScene } = await import('./techStackScene.js');
    techController = initTechStackScene({
      stage: techStage,
      canvas: document.getElementById('threeTechCanvas'),
      nodeCard: document.getElementById('threeNodeCard'),
      autoBtn: document.getElementById('threeAutoBtn'),
      resetBtn: document.getElementById('threeResetBtn'),
      filterButtons: Array.from(techStage.querySelectorAll('.three-filter-btn'))
    });
  } catch (_) {
    techStage.classList.add('three-fallback-mode');
  }
}

if (techStage) {
  const rect = techStage.getBoundingClientRect();
  if (rect.top < window.innerHeight + 350) {
    bootTechStack();
  } else if ('IntersectionObserver' in window) {
    const lazyObs = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        lazyObs.disconnect();
        bootTechStack();
      }
    }, { rootMargin: '400px 0px' });
    lazyObs.observe(techStage);
  } else {
    bootTechStack();
  }
  window.addEventListener('hashchange', () => {
    if (!techLoaded && location.hash === '#tech-skills') bootTechStack();
  });
}

window.addEventListener('beforeunload', () => {
  if (heroController && heroController.destroy) heroController.destroy();
  if (techController && techController.destroy) techController.destroy();
  if (depthController && depthController.destroy) depthController.destroy();
});
