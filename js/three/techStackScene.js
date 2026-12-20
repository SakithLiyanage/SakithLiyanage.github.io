import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  hasWebGL,
  getAdaptiveDPR,
  createGlowSpriteTexture,
  createLabelSprite,
  disposeObject3D,
  reducedMotionQuery
} from './utils.js';

const TECH_NODES = [
  { name: 'React 18', group: 'frontend', category: 'Frontend Engineering', color: '#06b6d4', detail: 'Component architecture, hooks & interactive web UIs', match: 'React' },
  { name: 'Next.js', group: 'frontend', category: 'Frontend Engineering', color: '#06b6d4', detail: 'Full-stack SSR/App Router apps & edge deployments', match: 'Next.js' },
  { name: 'TypeScript', group: 'frontend', category: 'Frontend Engineering', color: '#06b6d4', detail: 'Strict type-safe full-stack monorepos & API contracts', match: 'TypeScript' },
  { name: 'Three.js', group: 'frontend', category: 'Frontend Engineering', color: '#22d3ee', detail: 'Real-time WebGL scenes, GLSL shaders & Blender GLB integration', match: 'Three.js' },
  { name: 'Spring Boot', group: 'backend', category: 'Backend Engineering', color: '#3b82f6', detail: 'Java microservices, REST APIs & enterprise backends', match: 'Spring Boot' },
  { name: 'ASP.NET Core', group: 'backend', category: 'Backend Engineering', color: '#3b82f6', detail: 'Enterprise .NET 8 C# APIs, EF Core & Razor apps', match: 'C# / ASP.NET Core' },
  { name: 'Node.js', group: 'backend', category: 'Backend Engineering', color: '#3b82f6', detail: 'Express v5, Prisma ORM & event-driven backend services', match: 'Node.js' },
  { name: 'RabbitMQ / Redis', group: 'backend', category: 'Backend Engineering', color: '#60a5fa', detail: 'Async message queues, pub/sub & caching layers', match: 'RabbitMQ / Redis' },
  { name: 'Docker & K8s', group: 'cloud', category: 'Cloud & DevOps', color: '#38bdf8', detail: 'Containerized multi-service stacks & Kubernetes orchestration', match: 'Docker' },
  { name: 'AWS', group: 'cloud', category: 'Cloud & DevOps', color: '#38bdf8', detail: 'Cloud infrastructure, hosting & scalable deployments', match: 'AWS' },
  { name: 'PostgreSQL', group: 'cloud', category: 'Database Engineering', color: '#60a5fa', detail: 'Relational schema design, ACID transactions & tuning', match: 'PostgreSQL' },
  { name: 'MongoDB', group: 'cloud', category: 'Database Engineering', color: '#60a5fa', detail: 'Document data modeling & aggregation pipelines', match: 'MongoDB' },
  { name: 'Gemini / Groq AI', group: 'ai', category: 'AI & Machine Learning', color: '#22d3ee', detail: 'LLM integrations, Qwen2-VL vision models & OCR automation', match: 'Gemini & Groq AI' },
  { name: 'Flutter & Kotlin', group: 'ai', category: 'Mobile Development', color: '#0ea5e9', detail: 'Cross-platform Flutter & native Android mobile apps', match: 'Flutter' },
  { name: 'OAuth 2.0 / OIDC', group: 'backend', category: 'Security & Integrations', color: '#6366f1', detail: 'JWT auth, OWASP/CWE remediation, PayHere & Stripe', match: 'OAuth 2.0 / OIDC' },
  { name: 'Blender & Figma', group: 'frontend', category: 'Design & Creative Tools', color: '#93c5fd', detail: '3D GLB modeling, UI design systems & brand visuals', match: 'Figma' }
];

export function initTechStackScene({ stage, canvas, nodeCard, autoBtn, resetBtn, filterButtons }) {
  if (!stage || !canvas || !hasWebGL()) {
    if (stage) stage.classList.add('three-fallback-mode');
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    stage.classList.add('three-fallback-mode');
    return null;
  }

  renderer.setPixelRatio(getAdaptiveDPR(2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(42, stage.clientWidth / Math.max(1, stage.clientHeight), 0.1, 100);
  const defaultCamZ = 8.6;
  let targetCamZ = defaultCamZ;
  camera.position.set(0, 0.35, defaultCamZ);

  scene.add(new THREE.AmbientLight(0x93c5fd, 0.85));
  const keyLight = new THREE.DirectionalLight(0x3b82f6, 3.2);
  keyLight.position.set(-5, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x06b6d4, 3.4);
  rimLight.position.set(5, -3, 4);
  scene.add(rimLight);

  const coreLight = new THREE.PointLight(0x38bdf8, 12, 16);
  coreLight.position.set(0, 0, 0);
  scene.add(coreLight);

  const constellationGroup = new THREE.Group();
  constellationGroup.rotation.set(0.16, -0.35, 0);
  scene.add(constellationGroup);

  const corePivot = new THREE.Group();
  constellationGroup.add(corePivot);

  // Outer Orbital Gyroscope Ring around the Blender Core
  const outerGyro = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.012, 10, 96),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.32 })
  );
  outerGyro.rotation.set(Math.PI * 0.42, 0.2, 0);
  constellationGroup.add(outerGyro);

  // Subtle Ambient 3D Dust Particles inside the Stage
  const dustCount = reducedMotionQuery.matches ? 60 : 180;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const r = 1.8 + Math.random() * 3.4;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    dustPos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    dustPos[i * 3 + 1] = r * Math.cos(ph) * 0.72;
    dustPos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustTex = createGlowSpriteTexture();
  const dustPoints = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({
      size: 0.11,
      map: dustTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  constellationGroup.add(dustPoints);

  function addFallbackCore() {
    const ico = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 0),
      new THREE.MeshPhysicalMaterial({
        color: 0x0b101b,
        metalness: 0.92,
        roughness: 0.16,
        clearcoat: 1.0,
        emissive: 0x2563eb,
        emissiveIntensity: 0.65
      })
    );
    const cage = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.06, 0),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: 0.8 })
    );
    corePivot.add(ico, cage);
  }

  const loader = new GLTFLoader();
  loader.load(
    'models/tech-core.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const normScale = 2.25 / maxDim;
      model.scale.setScalar(normScale);
      model.position.sub(center.multiplyScalar(normScale));
      corePivot.add(model);
    },
    undefined,
    () => addFallbackCore()
  );

  const nodeMeshes = [];
  const nodeEntries = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const packetGeo = new THREE.SphereGeometry(0.036, 8, 8);

  TECH_NODES.forEach((spec, idx) => {
    const t = idx / (TECH_NODES.length - 1);
    const y = 1 - t * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * idx;
    const orbitR = 2.75 + (idx % 3) * 0.25;
    const pos = new THREE.Vector3(
      Math.cos(theta) * radiusAtY * orbitR,
      y * orbitR * 0.72,
      Math.sin(theta) * radiusAtY * orbitR
    );

    const col = new THREE.Color(spec.color);
    const geo = idx % 2 === 0
      ? new THREE.OctahedronGeometry(0.145, 0)
      : new THREE.IcosahedronGeometry(0.135, 0);
    const mat = new THREE.MeshPhysicalMaterial({
      color: 0x0b101b,
      metalness: 0.88,
      roughness: 0.16,
      clearcoat: 0.85,
      emissive: col,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 1
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    constellationGroup.add(mesh);

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.009, 8, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.44 })
    );
    haloRing.position.copy(pos);
    haloRing.rotation.set(idx * 0.5, idx * 0.7, 0);
    constellationGroup.add(haloRing);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
    const lineMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.22 });
    const line = new THREE.Line(lineGeo, lineMat);
    constellationGroup.add(line);

    // Animated Data Packet traveling along the conduit from Core -> Node
    const packet = new THREE.Mesh(
      packetGeo,
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 })
    );
    constellationGroup.add(packet);

    const sprite = createLabelSprite(spec.name, spec.color);
    sprite.position.set(pos.x, pos.y + 0.31, pos.z);
    constellationGroup.add(sprite);

    const entry = {
      ...spec,
      basePos: pos.clone(),
      mesh,
      haloRing,
      line,
      packet,
      sprite,
      phase: idx * 0.62,
      packetOffset: (idx * 0.19) % 1
    };
    mesh.userData.entry = entry;
    nodeMeshes.push(mesh);
    nodeEntries.push(entry);
  });

  const shockwaves = [];
  function spawnShockwave(hexColor) {
    for (let k = 0; k < 2; k++) {
      const wave = new THREE.Mesh(
        new THREE.TorusGeometry(0.65 + k * 0.25, 0.022, 10, 56),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hexColor), transparent: true, opacity: 0.85 - k * 0.25 })
      );
      wave.rotation.x = Math.PI * 0.5 + k * 0.2;
      constellationGroup.add(wave);
      shockwaves.push({ mesh: wave, life: -k * 0.14 });
    }
  }

  const allTechIcons = Array.from(document.querySelectorAll('#tech-skills .tech-icon'));
  let highlightTimer = null;
  function highlightDomIcon(matchName) {
    allTechIcons.forEach((el) => el.classList.remove('is-three-active'));
    if (!matchName) return;
    const target = allTechIcons.find((el) => (el.dataset.tooltip || '').toLowerCase() === matchName.toLowerCase());
    if (target) {
      target.classList.add('is-three-active');
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => target.classList.remove('is-three-active'), 2600);
    }
  }

  function updateHud(entry, isClick) {
    if (!nodeCard) return;
    if (!entry) {
      nodeCard.innerHTML =
        '<span class="three-node-cat">Interactive 3D Stack</span>' +
        '<h4>Drag to orbit 360&deg; &middot; Click any node to focus</h4>' +
        '<p>Blender titanium reactor core + 16 interactive WebGL nodes across 8 domains.</p>';
      return;
    }
    nodeCard.innerHTML =
      `<span class="three-node-cat" style="color:${entry.color};border-color:${entry.color}55">${entry.category}</span>` +
      `<h4>${entry.name}</h4>` +
      `<p>${entry.detail}${isClick ? ' — Highlighted below' : ''}</p>`;
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(-99, -99);
  let isDragging = false;
  let dragMoved = false;
  let prevX = 0;
  let prevY = 0;
  let velX = 0;
  let velY = 0;
  let autoRotate = !reducedMotionQuery.matches;
  let hoveredEntry = null;
  let selectedEntry = null;
  let activeFilter = 'all';

  if (filterButtons && filterButtons.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.threeFilter || 'all';
        filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        selectedEntry = null;
        targetCamZ = activeFilter === 'all' ? defaultCamZ : 7.85;
        spawnShockwave(activeFilter === 'frontend' ? '#06b6d4' : '#3b82f6');
        updateHud(null, false);
      });
    });
  }

  if (autoBtn) {
    autoBtn.classList.toggle('is-active', autoRotate);
    autoBtn.addEventListener('click', () => {
      autoRotate = !autoRotate;
      autoBtn.classList.toggle('is-active', autoRotate);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      constellationGroup.rotation.set(0.16, -0.35, 0);
      velX = 0;
      velY = 0;
      selectedEntry = null;
      activeFilter = 'all';
      targetCamZ = defaultCamZ;
      if (filterButtons) {
        filterButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.threeFilter === 'all'));
      }
      updateHud(null, false);
    });
  }

  function updatePointer(e) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragMoved = false;
    prevX = e.clientX;
    prevY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener('pointermove', (e) => {
    updatePointer(e);
    if (isDragging) {
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
      velY = dx * 0.0062;
      velX = dy * 0.0052;
      constellationGroup.rotation.y += velY;
      constellationGroup.rotation.x = Math.max(-0.9, Math.min(0.9, constellationGroup.rotation.x + velX));
      prevX = e.clientX;
      prevY = e.clientY;
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!dragMoved) {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      if (hits.length > 0) {
        selectedEntry = hits[0].object.userData.entry;
        targetCamZ = 7.35;
        spawnShockwave(selectedEntry.color);
        updateHud(selectedEntry, true);
        highlightDomIcon(selectedEntry.match);
      } else if (selectedEntry) {
        selectedEntry = null;
        targetCamZ = activeFilter === 'all' ? defaultCamZ : 7.85;
        updateHud(null, false);
      }
    }
    isDragging = false;
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  });

  canvas.addEventListener('pointerleave', () => {
    isDragging = false;
    pointer.set(-99, -99);
    hoveredEntry = null;
    canvas.style.cursor = 'grab';
    if (!selectedEntry) updateHud(null, false);
  });

  function syncSize() {
    const w = stage.clientWidth;
    const h = Math.max(1, stage.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getAdaptiveDPR(2));
    renderer.setSize(w, h, false);
  }
  syncSize();
  const resizeObs = 'ResizeObserver' in window ? new ResizeObserver(syncSize) : null;
  if (resizeObs) resizeObs.observe(stage);

  let inView = true;
  let animId = null;
  const clock = new THREE.Clock();
  const tmpScale = new THREE.Vector3();

  function animateStage() {
    if (!inView || document.hidden) {
      animId = null;
      return;
    }

    const t = clock.getElapsedTime();
    const speed = reducedMotionQuery.matches ? 0.1 : 1.0;

    // Smooth camera focus zoom
    camera.position.z += (targetCamZ - camera.position.z) * 0.06;

    if (!isDragging) {
      constellationGroup.rotation.y += velY;
      constellationGroup.rotation.x = Math.max(-0.9, Math.min(0.9, constellationGroup.rotation.x + velX));
      velX *= 0.92;
      velY *= 0.92;
      if (autoRotate && !hoveredEntry) {
        constellationGroup.rotation.y += 0.0026 * speed;
      }
    }

    corePivot.rotation.y = t * 0.44 * speed;
    corePivot.rotation.x = Math.sin(t * 0.65) * 0.16;
    outerGyro.rotation.z = -t * 0.32 * speed;
    dustPoints.rotation.y = -t * 0.04 * speed;
    coreLight.intensity = 10 + Math.sin(t * 2.2) * 3.0;

    if (!isDragging && pointer.x > -2) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      const nextHover = hits.length > 0 ? hits[0].object.userData.entry : null;
      if (nextHover !== hoveredEntry) {
        hoveredEntry = nextHover;
        canvas.style.cursor = hoveredEntry ? 'pointer' : 'grab';
        if (hoveredEntry) updateHud(hoveredEntry, false);
        else if (selectedEntry) updateHud(selectedEntry, false);
        else updateHud(null, false);
      }
    }

    nodeEntries.forEach((entry) => {
      const matchesFilter = activeFilter === 'all' || entry.group === activeFilter;
      const isHot = entry === hoveredEntry || entry === selectedEntry;
      const floatY = Math.sin(t * 1.3 + entry.phase) * 0.08;
      entry.mesh.position.y = entry.basePos.y + floatY;
      entry.mesh.rotation.y += 0.015 * speed;
      entry.mesh.rotation.x += 0.01 * speed;
      entry.haloRing.position.y = entry.mesh.position.y;
      entry.haloRing.rotation.z += 0.024 * speed;
      entry.sprite.position.y = entry.mesh.position.y + (isHot ? 0.37 : 0.31);

      // Animate glowing data packet along radial conduit
      const prog = (t * 0.38 * speed + entry.packetOffset) % 1;
      entry.packet.position.set(
        entry.mesh.position.x * prog,
        entry.mesh.position.y * prog,
        entry.mesh.position.z * prog
      );
      entry.packet.visible = matchesFilter || isHot;

      const targetScale = isHot ? 1.48 : (matchesFilter ? 1.05 : 0.62);
      tmpScale.set(targetScale, targetScale, targetScale);
      entry.mesh.scale.lerp(tmpScale, 0.14);

      const targetNodeOp = isHot ? 1.0 : (matchesFilter ? 0.96 : 0.22);
      entry.mesh.material.opacity += (targetNodeOp - entry.mesh.material.opacity) * 0.14;
      entry.sprite.material.opacity += ((isHot ? 1.0 : (matchesFilter ? 0.94 : 0.18)) - entry.sprite.material.opacity) * 0.14;
      entry.line.material.opacity += ((isHot ? 0.85 : (matchesFilter ? 0.28 : 0.05)) - entry.line.material.opacity) * 0.14;
      entry.haloRing.material.opacity += ((isHot ? 0.95 : (matchesFilter ? 0.45 : 0.08)) - entry.haloRing.material.opacity) * 0.14;
    });

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life += 0.03;
      if (sw.life < 0) continue;
      const s = 1 + sw.life * 4.8;
      sw.mesh.scale.set(s, s, s);
      sw.mesh.material.opacity = Math.max(0, 0.85 * (1 - sw.life));
      if (sw.life >= 1) {
        constellationGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        shockwaves.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    animId = requestAnimationFrame(animateStage);
  }

  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView && !document.hidden && !animId) {
        clock.getDelta();
        animateStage();
      }
    }, { threshold: 0.05 });
    io.observe(stage);
  }

  const onVisibility = () => {
    if (!document.hidden && inView && !animId) {
      clock.getDelta();
      animateStage();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  animateStage();

  return {
    destroy() {
      if (animId) cancelAnimationFrame(animId);
      if (resizeObs) resizeObs.disconnect();
      if (io) io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      disposeObject3D(scene);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
