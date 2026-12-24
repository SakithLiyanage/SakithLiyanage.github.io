// The tower: five glass layers of a full-stack system. Scrolling flies through it,
// a request lights each layer as it passes, and at the end it all turns into "38".
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const C = { maroon: '#a3124a', ink: '#25060f', white: '#ffffff', pink: '#ff7fae', orange: '#ff6a2b', sky: '#4dbdf5', sun: '#ffb000' };
const GROUND = ['#07050a', '#13060f', '#140805', '#04111a', '#121003', '#0b0709', '#07050a'].map((c) => new THREE.Color(c));
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const mix = (a, b, t) => a + (b - a) * t;
const back = (v) => { v = clamp(v) - 1; return 1 + 2.2 * v * v * v + 1.2 * v * v; };

/** progress() returns 0 at the hero, 1..5 at each layer and 6 at the finale. */
export function mountStack(canvas, { progress, reduced }) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  let dpr = Math.min(devicePixelRatio, small ? 1.5 : 1.6), bloomOn = true;
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false; // refreshed every other frame in draw()

  const scene = new THREE.Scene();
  scene.background = GROUND[0].clone();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(28, 1, 1, 160);
  const sun = new THREE.DirectionalLight('#fff1dc', 1.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8, near: 1, far: 42 });
  sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.55, 0.55, 1);
  composer.addPass(new RenderPass(scene, camera)); composer.addPass(bloom); composer.addPass(new OutputPass());

  const mats = {};
  for (const k in C) mats[k] = new THREE.MeshStandardMaterial({ color: C[k], roughness: 0.34 });
  const mesh = (geo, mat, parent, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mats[mat]);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  const box = (w, h, d, r = 0.05) => new RoundedBoxGeometry(w, h, d, 3, r);

  // glass slab with a lit rim
  const tower = new THREE.Group();
  scene.add(tower);
  const slabGeo = box(4.4, 0.3, 4.4, 0.14);
  const rimShape = new THREE.Shape(), R = 2.22, r = 0.2;
  rimShape.moveTo(-R + r, -R); rimShape.lineTo(R - r, -R); rimShape.quadraticCurveTo(R, -R, R, -R + r);
  rimShape.lineTo(R, R - r); rimShape.quadraticCurveTo(R, R, R - r, R); rimShape.lineTo(-R + r, R);
  rimShape.quadraticCurveTo(-R, R, -R, R - r); rimShape.lineTo(-R, -R + r); rimShape.quadraticCurveTo(-R, -R, -R + r, -R);
  const rimPts = rimShape.getPoints(8).map((v) => new THREE.Vector3(v.x, 0, v.y)); rimPts.pop();
  const rimGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true, 'catmullrom', 0.05), 220, 0.026, 6, true);
  const layers = ['pink', 'orange', 'sky', 'sun', 'white'].map((color) => {
    const g = new THREE.Group(), kit = new THREE.Group();
    const slab = new THREE.Mesh(slabGeo, new THREE.MeshPhysicalMaterial({ color: C[color], transparent: true, opacity: 0.42, roughness: 0.42, specularIntensity: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.9 }));
    slab.receiveShadow = true; g.add(slab);
    const base = new THREE.Color(C[color]), rim = new THREE.Mesh(rimGeo, new THREE.MeshBasicMaterial({ color: base }));
    g.add(rim); kit.position.y = 0.15; g.add(kit); tower.add(g);
    return { g, kit, rim, slab, base, heat: 0, tick: () => {} };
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
      const r = mesh(rod, 'white', net); r.position.copy(a).add(b).multiplyScalar(0.5);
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

  // the request: a point of light with a tail
  const N_TAIL = 26, tail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.15, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffd27a').multiplyScalar(2.6) }), N_TAIL);
  tail.frustumCulled = false; tower.add(tail);
  const lamp = new THREE.PointLight('#ffb84a', 14, 6, 1.6); tower.add(lamp);
  const path = Array.from({ length: N_TAIL }, () => new THREE.Vector3(2.1, 8, 2.1)), head = new THREE.Vector3(), m4 = new THREE.Matrix4(), scaled = (k) => m4.makeScale(k, k, k);

  // particles: a slow stream around the tower that later spells the number
  const COUNT = small ? 4500 : 9000, home = new Float32Array(COUNT * 3), goal = new Float32Array(COUNT * 3), tint = new Float32Array(COUNT * 3), seed = new Float32Array(COUNT);
  {
    const c = document.createElement('canvas'); c.width = 360; c.height = 220;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.font = '900 230px "Roboto Flex", "Arial Black", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('38', 180, 195);
    const px = x.getImageData(0, 0, 360, 220).data, on = [];
    for (let i = 0; i < 360 * 220; i++) if (px[i * 4 + 3] > 128) on.push(i);
    const pal = ['sun', 'sun', 'sun', 'sun', 'orange', 'orange', 'white', 'pink'].map((k) => new THREE.Color(C[k]));
    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2, d = 3.6 + Math.pow(Math.random(), 1.7) * 9;
      home.set([a, (Math.random() - 0.5) * 26, d], i * 3);
      const q = on[(Math.random() * on.length) | 0] || 0;
      goal.set([((q % 360) + Math.random() - 180) / 100, -((q / 360 | 0) + Math.random() - 113) / 100, (Math.random() - 0.5) * 0.35], i * 3);
      pal[(Math.random() * pal.length) | 0].toArray(tint, i * 3); seed[i] = Math.random();
    }
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.BufferAttribute(home, 3)); pg.setAttribute('goal', new THREE.BufferAttribute(goal, 3));
  pg.setAttribute('tint', new THREE.BufferAttribute(tint, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const U = { t: { value: 0 }, form: { value: 0 }, scale: { value: 1 }, px: { value: 1 }, mouse: { value: new THREE.Vector2(99, 99) }, aimY: { value: 0 }, wide: { value: 1 } };
  const dust = new THREE.Points(pg, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 goal, tint; attribute float seed;
      uniform float t, form, scale, px, aimY, wide; uniform vec2 mouse;
      varying vec3 vC; varying float vA;
      void main() {
        float a = position.x + t * (.10 + seed * .12) * (6. / position.z);
        float y = mod(position.y - t * (.25 + seed * .5) + 13., 26.) - 13.;
        vec4 flow = viewMatrix * vec4(cos(a) * position.z, y + aimY, sin(a) * position.z, 1.);
        vec4 mid = viewMatrix * vec4(0., aimY, 0., 1.);
        float k = smoothstep(seed * .45, seed * .45 + .55, form);
        vec3 g = goal * scale;
        g.xy += vec2(sin(t * 1.3 + seed * 40.), cos(t * 1.1 + seed * 50.)) * .025 * scale;
        vec2 d = g.xy - mouse; float l = length(d) + .001;
        g.xy += d / l * exp(-l * l / (.32 * scale * scale)) * .75 * scale;
        g.z += exp(-l * l / (.32 * scale * scale)) * seed * 1.6 * scale;
        vec3 p = mix(flow.xyz, mid.xyz + g, k);
        p.xy += vec2(sin(seed * 60.), cos(seed * 91.)) * sin(k * 3.14159) * 3.;
        gl_Position = projectionMatrix * vec4(p, 1.);
        gl_PointSize = min(px * mix(.03 + seed * .05, .045 + seed * .03, k) / -p.z, px * .0045);
        vC = tint * mix(.9, 1., k); 
        // only a third of them show in the stream, and they thin out behind the text
        vec2 ndc = gl_Position.xy / gl_Position.w;
        float clear = mix(smoothstep(-.35, .1, ndc.y), smoothstep(-.15, .25, ndc.x), wide);
        vA = mix(step(fract(seed * 7.3), .34) * mix(.12, .75, clear), .8, k);
      }`,
    fragmentShader: `varying vec3 vC; varying float vA;
      void main() { float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vC, vA * smoothstep(.5, .15, d)); }`,
  }));
  dust.frustumCulled = false; scene.add(dust);

  let w = 0, h = 0, p = progress(), px = 0, py = 0, tx = 0, ty = 0, visible = true, raf = 0, last = 0, t = 1.2;
  let born = reduced ? 9 : 0, speed = 0, sent = -1, done = null, slow = 0, frames = 0, odd = false, smoothEdges = true;
  const aim = new THREE.Vector3(), bg = new THREE.Color();

  function draw(dt) {
    const narrow = w < 861, a = p - 1, open = smooth(p), end = smooth((p - 5.08) / 0.75);
    const gap = mix(1.8, 2.7, open), lift = narrow ? 19 : 14;
    const f = clamp(p, 0, 6), gi = Math.min(5, Math.floor(f));
    bg.copy(GROUND[gi]).lerp(GROUND[gi + 1], smooth(f - gi)); scene.background.copy(bg);

    // where the request is: 0..5 counts layers from the top
    const idle = p < 0.5 && sent < 0, run = sent >= 0 ? sent : idle ? (t * 0.42) % 5 : clamp(a, 0, 4);
    const li = Math.min(4, Math.floor(run)), fr = idle || sent >= 0 ? run - li : 0;
    const drop = li < 4 ? smooth((fr - 0.72) / 0.28) : 0;
    const u = ((idle || sent >= 0 ? clamp(fr / 0.72) : t * 0.22) % 1) * 4, s = Math.min(3, u | 0), e = (u - s) * 4.44 - 2.22;

    layers.forEach((l, i) => {
      const land = back((born - 0.12 - (4 - i) * 0.17) / 0.95), out = i === 4 ? end : 0;
      l.g.position.y = (2 - i) * gap + smooth((a - i - 0.15) / 0.7) * (i < 4 ? lift : 0) + (1 - land) * 13;
      l.g.rotation.y = (1 - land) * 2.4 + clamp(speed * 0.5, -0.9, 0.9) * (i - 2) * 0.32 * (1 - Math.min(1, Math.max(0, a)) * 0.5) - out * 2.6;
      l.g.scale.setScalar(Math.max(0.001, 1 - out));
      l.g.visible = land > 0.02 && out < 0.99 && l.g.position.y - (2 - Math.max(0, a)) * gap < lift * 0.9 + (1 - land) * 13;
      l.kit.scale.setScalar(mix(0.62, 1, open));
      const here = i === li && end < 0.5 ? 1 : 0;
      l.heat += (here - l.heat) * (1 - Math.exp(-dt * (here ? 14 : 2.6)));
      l.rim.material.color.copy(l.base).multiplyScalar(0.55 + l.heat * (sent >= 0 ? 3.4 : 2));
      l.slab.material.opacity = 0.4 + l.heat * 0.22;
      l.tick(t + i);
    });

    const top = layers[li].g.position.y, next = layers[Math.min(4, li + 1)].g.position.y;
    head.set([e, 2.22, -e, -2.22][s], (idle || sent >= 0 ? mix(top, next, drop) : (2 - run) * gap) + 0.12, [2.22, -e, -2.22, e][s]);
    path.unshift(path.pop().copy(head));
    if (path[1].distanceTo(head) > 3) path.forEach((v) => v.copy(head));
    const glow = born > 1.7 ? 1 - end : 0;
    path.forEach((v, i) => tail.setMatrixAt(i, scaled(Math.max(0.0001, glow * (1 - i / N_TAIL) ** 1.4)).setPosition(v)));
    tail.instanceMatrix.needsUpdate = true;
    lamp.position.copy(head); lamp.position.y += 0.5; lamp.intensity = glow * (sent >= 0 ? 26 : 14);

    // camera: a quarter turn per layer, pulling back between them
    const aspect = w / h, c = clamp(a, 0, 5), swing = Math.sin((c - Math.floor(c)) * Math.PI) * (a > 0 ? 1 : 0);
    const high = (narrow ? Math.max(mix(22, 15.5, open), 7.6 / aspect) : Math.max(mix(13.4, 9.6, open), 13.5 / aspect)) + swing * 3.2;
    const dist = high / (2 * Math.tan(THREE.MathUtils.degToRad(14)));
    const turn = Math.PI / 4 + (Math.floor(c) + smooth(c - Math.floor(c))) * Math.PI / 2 + px * 0.26 + (reduced ? 0 : Math.sin(t * 0.25) * 0.06) - (1 - smooth(born / 2.2)) * 1.1;
    const tilt = 0.52 - py * 0.13 - swing * 0.3;
    aim.set(0, mix(0, (2 - clamp(a, 0, 4)) * gap + 0.75, open), 0);
    camera.position.set(Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)).multiplyScalar(dist).add(aim);
    camera.lookAt(aim);
    const ox = narrow ? 0 : -w * 0.25, oy = narrow ? h * mix(0.2, 0.235, open) : 0;
    camera.setViewOffset(w, h, ox, oy, w, h);
    sun.position.set(aim.x - 5, aim.y + 15, 6); sun.target.position.copy(aim);

    U.t.value = t; U.wide.value = narrow ? 0 : 1; U.form.value = smooth((p - 5.15) / 0.8); U.aimY.value = aim.y;
    U.scale.value = narrow ? Math.min(2.2, high * aspect / 4.4) : Math.min(high * 0.24, high * aspect * 0.12);
    U.px.value = h * dpr / (2 * Math.tan(THREE.MathUtils.degToRad(14)));
    U.mouse.value.set((tx * 0.5 * w + ox) * high / h, (-ty * 0.5 * h - oy) * high / h);
    renderer.shadowMap.needsUpdate = (odd = !odd) || dt === 0;
    bloomOn ? composer.render() : renderer.render(scene, camera);
  }
  function size() {
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr); composer.setSize(w, h);
    bloom.setSize(w * dpr / 2, h * dpr / 2); // glow is soft, half resolution is enough
  }
  function resize() {
    w = canvas.clientWidth; h = canvas.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h; size(); draw(0);
  }
  function frame(now) {
    raf = 0;
    const raw = (now - last) / 1000 || 0, dt = Math.min(0.05, raw); last = now;
    const k = 1 - Math.exp(-dt * 6);
    if (reduced) p = progress();
    else {
      t += dt; born += dt;
      const was = p; p += (progress() - p) * k; px += (tx - px) * k; py += (ty - py) * k;
      speed += ((dt ? (p - was) / dt : 0) - speed) * k;
      // step quality down on machines that cannot keep up
      if (born > 2.5 && raw < 0.4) {
        slow += raw > 0.0205 ? 1 : 0;
        if (++frames === 60) {
          if (slow > 14) {
            if (dpr > 1) { dpr = 1; size(); }
            else if (smoothEdges) { smoothEdges = false; for (const rt of [composer.renderTarget1, composer.renderTarget2]) { rt.samples = 0; rt.dispose(); } }
            else if (slow > 36) bloomOn = false;
          }
          frames = slow = 0;
        }
      }
    }
    if (sent >= 0) { sent += dt * 2.6; if (sent >= 4.7) { sent = -1; done(); } }
    draw(dt);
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

  /** Play one request through every layer; resolves when it reaches the data. */
  return { send: () => (reduced || !visible ? Promise.resolve() : new Promise((ok) => { sent = 0; done = ok; })) };
}
