import { reducedMotionQuery } from './utils.js';

/**
 * Adds tactile 3D perspective tilt + dynamic specular glare sheen
 * to showcase cards on desktop pointer devices.
 * Automatically disabled on touch devices and prefers-reduced-motion.
 */
export function initDepthCards() {
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reducedMotionQuery.matches || !finePointer.matches) return null;

  const selector = '.portfolio-box, .servicesItem, .timeline-card, .award-card, .cert-pill-card';
  const cards = Array.from(document.querySelectorAll(selector));
  const cleanups = [];

  cards.forEach((card) => {
    card.classList.add('depth-3d-card');
    let rafId = null;

    const onMove = (e) => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 11;
        card.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
    };

    const onLeave = () => {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transform = '';
    };

    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave, { passive: true });
    cleanups.push(() => {
      if (rafId) cancelAnimationFrame(rafId);
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
      card.style.transform = '';
    });
  });

  return {
    destroy() {
      cleanups.forEach((fn) => fn());
    }
  };
}
