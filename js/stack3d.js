// The tower: five layers of a full-stack system, opened by scrolling.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const C = { maroon: '#7d0f33', ink: '#25060f', white: '#ffffff', pink: '#ff8db2', orange: '#ff6a2b', sky: '#62c3f0', sun: '#ffb000' };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;

/** progress() returns 0 at the hero and 1..5 when that layer's text is centred. */
export function mountStack(canvas, { progress, reduced }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 140);
  scene.add(new THREE.HemisphereLight('#ffffff', '#ffc9a0', 2.1));
  const sun = new THREE.DirectionalLight('#ffffff', 2.4);
  sun.position.set(-7, 15, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 42 });
  sun.shadow.normalBias = 0.04;
  scene.add(sun);

  const mats = {};
  for (const k in C) mats[k] = new THREE.MeshStandardMaterial({ color: C[k], roughness: 0.62 });
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mats[mat]);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

  const tower = new THREE.Group();
  scene.add(tower);
  const slabGeo = box(4.4, 0.34, 4.4, 0.14);
  const layers = ['maroon', 'white', 'pink', 'orange', 'sky'].map((color) => {
    const g = new THREE.Group(), kit = new THREE.Group();
    mesh(slabGeo, color, g); kit.position.y = 0.17; g.add(kit); tower.add(g);
    return { g, kit, tick: () => {} };
  });

  { // interface: two windows and a phone
    const { kit } = layers[0], parts = [];
    const win = (x, z, w, h, bar) => {
      const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = Math.PI / 4; kit.add(p);
      mesh(box(w, h, 0.12), 'white', p, 0, h / 2 + 0.1, 0);
      mesh(box(w, 0.2, 0.14, 0.04), bar, p, 0, h, 0.01);
      mesh(box(w * 0.42, h * 0.42, 0.06, 0.03), bar, p, -w * 0.21, h * 0.46, 0.07);
      for (let i = 0; i < 3; i++) mesh(box(w * 0.3, 0.08, 0.05, 0.02), 'ink', p, w * 0.26, h * 0.62 - i * 0.2, 0.07);
      parts.push(p);
    };
    win(-0.75, -0.75, 2.5, 1.75, 'orange');
    win(0.95, -0.55, 1.5, 1.1, 'sky');
    const phone = new THREE.Group(); phone.position.set(-0.35, 0, 1.15); phone.rotation.y = Math.PI / 4; kit.add(phone);
    mesh(box(0.68, 1.3, 0.12, 0.05), 'ink', phone, 0, 0.75, 0);
    mesh(box(0.56, 1.1, 0.04, 0.02), 'sun', phone, 0, 0.75, 0.06);
    mesh(box(0.4, 0.24, 0.04, 0.02), 'maroon', phone, 0, 1.05, 0.085);
    parts.push(phone);
    layers[0].tick = (t) => parts.forEach((p, i) => { p.position.y = 0.08 + Math.sin(t * 1.3 + i * 1.9) * 0.07; });
  }
  { // API: a field of handlers answering in waves
    const n = 6, inst = new THREE.InstancedMesh(box(0.38, 1, 0.38, 0.05), new THREE.MeshStandardMaterial({ roughness: 0.62 }), n * n);
    const m = new THREE.Matrix4(), col = new THREE.Color();
    inst.castShadow = inst.receiveShadow = true; inst.frustumCulled = false;
    for (let i = 0; i < n * n; i++) inst.setColorAt(i, col.set([C.maroon, C.maroon, C.orange, C.maroon, C.pink][(i * 7) % 5]));
    layers[1].kit.add(inst);
    layers[1].tick = (t) => {
      for (let i = 0; i < n * n; i++) {
        const x = i % n, z = (i / n) | 0, h = 0.75 + 0.5 * Math.sin(t * 1.7 - x * 0.75 - z * 0.5);
        m.makeScale(1, h, 1).setPosition((x - 2.5) * 0.52, h / 2, (z - 2.5) * 0.52);
        inst.setMatrixAt(i, m);
      }
      inst.instanceMatrix.needsUpdate = true;
    };
  }
  { // queue: parcels on a loop around stacked containers
    const { kit } = layers[2], parcels = [];
    [['maroon', 0, 0.3, 0.32], ['white', 0, 0.3, -0.32], ['sun', 0, 0.9, 0]].forEach(([c, x, y, z]) => {
      mesh(box(1.7, 0.56, 0.58, 0.04), c, kit, x, y, z);
      for (let i = 0; i < 6; i++) mesh(box(0.05, 0.44, 0.03, 0.01), 'ink', kit, x - 0.65 + i * 0.26, y, z + 0.29);
    });
    const belt = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.24, 4, 4), mats.ink);
    belt.rotation.set(-Math.PI / 2, 0, Math.PI / 4); belt.scale.z = 0.2; belt.receiveShadow = true; belt.position.y = 0.03;
    belt.scale.x = belt.scale.y = 1.3;
    kit.add(belt);
    for (let i = 0; i < 9; i++) parcels.push(mesh(box(0.34, 0.34, 0.34), ['orange', 'sky', 'white'][i % 3], kit));
    const S = 1.3;
    layers[2].tick = (t) => parcels.forEach((p, i) => {
      const u = ((t * 0.07 + i / 9) % 1) * 4, s = u | 0, f = (u - s) * 2 * S - S;
      p.position.set([f, S, -f, -S][s], 0.27, [-S, f, S, -f][s]);
    });
  }
  { // AI: a small network that keeps turning
    const { kit } = layers[3], net = new THREE.Group(); net.position.y = 1.3; kit.add(net);
    mesh(new THREE.CylinderGeometry(0.5, 0.75, 0.16, 32), 'maroon', kit, 0, 0.08, 0);
    const raw = new THREE.IcosahedronGeometry(1.02).attributes.position, pts = [];
    for (let i = 0; i < raw.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(raw, i);
      if (!pts.some((q) => q.distanceTo(v) < 0.01)) pts.push(v);
    }
    const rod = new THREE.CylinderGeometry(0.028, 0.028, 1, 6), up = new THREE.Vector3(0, 1, 0);
    pts.forEach((a, i) => pts.slice(i + 1).forEach((b) => {
      if (a.distanceTo(b) > 1.2) return;
      const r = mesh(rod, 'ink', net); r.position.copy(a).add(b).multiplyScalar(0.5);
      r.scale.y = a.distanceTo(b); r.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
    }));
    const ball = new THREE.SphereGeometry(0.19, 24, 16);
    const nodes = pts.map((p, i) => mesh(ball, ['maroon', 'white', 'sky'][i % 3], net, p.x, p.y, p.z));
    const core = mesh(new THREE.SphereGeometry(0.42, 32, 24), 'sun', net);
    layers[3].tick = (t) => {
      net.rotation.set(t * 0.18, t * 0.3, 0); core.scale.setScalar(1 + Math.sin(t * 2) * 0.07);
      nodes.forEach((n, i) => n.scale.setScalar(1 + 0.4 * Math.max(0, Math.sin(t * 2.2 - i * 0.9))));
    };
  }
  { // data: four databases, discs lifting as they are read
    const disc = new THREE.CylinderGeometry(0.62, 0.62, 0.3, 40), discs = [];
    [['maroon', -0.85, -0.85], ['white', 0.85, -0.85], ['sun', -0.85, 0.85], ['orange', 0.85, 0.85]].forEach(([c, x, z], k) => {
      for (let i = 0; i < 4; i++) { const d = mesh(disc, i % 2 && c === 'white' ? 'pink' : c, layers[4].kit, x, 0, z); d.userData = { i, k }; discs.push(d); }
    });
    layers[4].tick = (t) => discs.forEach((d) => {
      const { i, k } = d.userData, open = smooth(Math.sin(t * 0.9 - k * 1.57) * 1.4);
      d.position.y = 0.16 + i * (0.36 + open * 0.13);
    });
  }

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: C.ink, opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; tower.add(floor);
  const packet = mesh(new THREE.SphereGeometry(0.2, 24, 16), 'ink', tower);

  let w = 0, h = 0, p = progress(), px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, last = 0, t = 1.2;
  const aim = new THREE.Vector3();

  function draw() {
    const narrow = w < 861, a = p - 1, open = smooth(p);
    const gap = mix(1.8, 2.5, open), lift = narrow ? 17 : 12;
    layers.forEach((l, i) => {
      l.g.position.y = (2 - i) * gap + smooth((a - i - 0.15) / 0.7) * lift;
      l.g.visible = l.g.position.y - (2 - Math.max(0, a)) * gap < lift * 0.9;
      l.kit.scale.setScalar(mix(0.6, 1, open));
      l.tick(t + i);
    });
    floor.position.y = -2 * gap - 0.6;

    // the request: circles each layer's edge, then drops to the next
    const run = p < 0.5 ? (t * 0.42) % 5 : clamp(a, 0, 4);
    const li = Math.min(4, Math.floor(run)), f = p < 0.5 ? run - li : 0;
    const drop = li < 4 ? smooth((f - 0.72) / 0.28) : 0;
    const u = ((p < 0.5 ? clamp(f / 0.72) : t * 0.22) % 1) * 4, s = Math.min(3, u | 0), e = (u - s) * 4 - 2;
    const yAt = p < 0.5 ? mix((2 - li) * gap, (2 - li - 1) * gap, drop) : (2 - run) * gap;
    packet.position.set([e, 2, -e, -2][s], yAt + 0.4, [2, -e, -2, e][s]);

    const aspect = w / h;
    const high = narrow ? Math.max(mix(21, 15.5, open), 7.4 / aspect) : Math.max(mix(13, 9.2, open), 13.5 / aspect);
    const dist = high / (2 * Math.tan(THREE.MathUtils.degToRad(10)));
    const turn = Math.PI / 4 + px * 0.22 + (reduced ? 0 : Math.sin(t * 0.25) * 0.05) + Math.max(0, a) * 0.1, tilt = 0.56 - py * 0.1;
    aim.set(0, mix(0, (2 - clamp(a, 0, 4)) * gap + 0.75, open), 0);
    camera.position.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)).multiplyScalar(dist).add(aim);
    camera.lookAt(aim);
    camera.setViewOffset(w, h, narrow ? 0 : -w * 0.25, narrow ? h * mix(0.2, 0.235, open) : 0, w, h);
    sun.position.set(-4.5, 15 + aim.y, 5.5); sun.target.position.copy(aim); sun.target.updateMatrixWorld();
    renderer.render(scene, camera);
  }
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h; renderer.setSize(w, h, false); draw();
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    const k = 1 - Math.exp(-dt * 7);
    if (reduced) p = progress(); else { t += dt; p += (progress() - p) * k; px += (tx - px) * k; py += (ty - py) * k; }
    draw();
    if (!reduced) wake();
  }
  const wake = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };

  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); }); io.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  if (reduced) addEventListener('scroll', wake, { passive: true });
  else addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
  resize(); wake();
  canvas.classList.add('on');
}
