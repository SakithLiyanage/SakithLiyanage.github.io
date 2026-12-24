import { $, $$, reduced, riseHeadings, stretchNames } from './motion.js';
import { everything } from './fx.js';

stretchNames();
everything({ revealSel: '.cs-top .sub, .cs-top .lede, .cs-top .acts, .cs-row, .cs-two .wrap > *, .cs-cards a, .cs-list a' });
riseHeadings('.cs-arch h2, .cs-two h2, .cs-row h2');

/* the diagram draws itself when it comes into view, and only runs while visible */
$$('.map').forEach((map) => {
  if (reduced) { map.classList.add('drawn'); map.pauseAnimations?.(); return; }
  map.classList.add('wait'); map.pauseAnimations();
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) { map.pauseAnimations(); return; }
    map.classList.add('drawn'); map.unpauseAnimations();
  }, { threshold: 0.2 }).observe(map);
});

/* the screenshot lies back, then stands up as you scroll to it */
const shot = $('.cs-shot img');
if (shot && !reduced) {
  let queued = false;
  const tilt = () => {
    queued = false;
    const k = Math.min(1, Math.max(0, (shot.getBoundingClientRect().top - innerHeight * 0.12) / (innerHeight * 0.6)));
    shot.style.transform = `perspective(1300px) rotateX(${(k * 32).toFixed(2)}deg) scale(${(1 - k * 0.06).toFixed(4)})`;
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(tilt); } }, { passive: true });
  addEventListener('resize', tilt); shot.addEventListener('load', tilt); tilt();
}
