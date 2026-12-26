// The glass knot behind "Say hello", rendered live: it refracts the coloured lights
// circling it, leans toward the pointer and turns faster while the page scrolls.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function mountKnot(box) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 10.5);

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.45, 0.42, 360, 56, 2, 3),
    // a clear, iridescent shell: the page behind shows through, the edges catch the light
    // (true refraction would only bend what is inside the canvas, which is empty here)
    new THREE.MeshPhysicalMaterial({
      color: '#ffffff', metalness: 0.15, roughness: 0.04, transparent: true, opacity: 0.38, depthWrite: false,
      iridescence: 1, iridescenceIOR: 1.6, iridescenceThicknessRange: [220, 700],
      clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 2.4, specularIntensity: 1, sheen: 1, sheenColor: new THREE.Color('#ff9fd0'),
    }),
  );
  scene.add(knot);

  // bright orbs behind and around the glass: what the refraction bends
  const dot = document.createElement('canvas'); dot.width = dot.height = 64;
  { const g = dot.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.25, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }
  const glowTex = new THREE.CanvasTexture(dot);
  const orbs = ['#ffb61e', '#ff5fa0', '#5ccbff', '#9b87ff', '#ff7a3d'].map((c, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 2) * 0.04, 20, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.8) }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.9 }));
    halo.scale.setScalar(1.1);
    const light = new THREE.PointLight(c, 9, 6, 1.6);
    m.add(halo, light); scene.add(m);
    return { m, r: 2.3 + (i % 3) * 0.45, speed: 0.22 + i * 0.05, off: (i / 5) * Math.PI * 2, tilt: 0.6 + i * 0.3 };
  });
  scene.add(new THREE.AmbientLight('#ffffff', 0.15));
  knot.renderOrder = 1;

  let w = 0, h = 0, raf = 0, visible = false, last = 0, t = 0, spin = 0;
  let tx = 0, ty = 0, px = 0, py = 0, prevY = scrollY, vel = 0;
  const resize = () => {
    w = box.clientWidth; h = box.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; t += dt;
    const dy = scrollY - prevY; prevY = scrollY; vel += (dy - vel) * 0.08;
    spin += dt * (0.25 + Math.min(Math.abs(vel), 60) * 0.035);
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    knot.rotation.set(0.35 + py * 0.5 + Math.sin(t * 0.4) * 0.1, spin + px * 0.7, Math.sin(t * 0.3) * 0.15);
    knot.position.y = Math.sin(t * 0.8) * 0.12;
    knot.scale.setScalar(1 + Math.min(Math.abs(vel), 40) * 0.003);
    orbs.forEach((o) => {
      const a = t * o.speed + o.off;
      o.m.position.set(Math.cos(a) * o.r, Math.sin(a * 1.3) * o.tilt, Math.sin(a) * o.r - 1.2);
    });
    renderer.render(scene, camera);
    if (visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  new ResizeObserver(resize).observe(box);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }, { rootMargin: '120px' }).observe(box);
  document.addEventListener('visibilitychange', wake);
  addEventListener('pointermove', (e) => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  box.append(canvas); resize();
  renderer.render(scene, camera);
  requestAnimationFrame(() => box.classList.add('gl-on'));
}
