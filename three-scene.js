import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function createGlowSpriteTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  grad.addColorStop(0.28, 'rgba(255, 255, 255, 0.72)');
  grad.addColorStop(0.65, 'rgba(139, 92, 246, 0.18)');
  grad.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createLabelSprite(text, accentHex) {
  const w = 320;
  const h = 76;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rounded dark pill background
  const r = 20;
  ctx.beginPath();
  ctx.moveTo(r, 6);
  ctx.lineTo(w - r, 6);
  ctx.quadraticCurveTo(w - 6, 6, w - 6, r);
  ctx.lineTo(w - 6, h - r);
  ctx.quadraticCurveTo(w - 6, h - 6, w - r, h - 6);
  ctx.lineTo(r, h - 6);
  ctx.quadraticCurveTo(6, h - 6, 6, h - r);
  ctx.lineTo(6, r);
  ctx.quadraticCurveTo(6, 6, r, 6);
  ctx.closePath();

  ctx.fillStyle = 'rgba(7, 7, 24, 0.84)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = accentHex;
  ctx.stroke();

  // Accent dot
  ctx.beginPath();
  ctx.arc(30, h / 2, 6, 0, Math.PI * 2);
  ctx.fillStyle = accentHex;
  ctx.fill();

  // Label text
  ctx.font = '600 24px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 48, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    depthTest: true
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.18, 0.28, 1);
  return sprite;
}

// ============================================================================
// PART A: Full-Viewport Scroll- & Mouse-Reactive Cosmic 3D WebGL Backdrop
// ============================================================================
function initCosmicBackdrop() {
  const canvas = document.getElementById('three-bg-canvas');
  if (!canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return; // Gracefully fall back to 2D canvas
  }

  document.body.classList.add('three-active');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0, 14);

  // Lights
  const ambient = new THREE.AmbientLight(0x8b5cf6, 0.7);
  scene.add(ambient);

  const lightViolet = new THREE.PointLight(0x8b5cf6, 36, 40);
  lightViolet.position.set(-6, 4, 6);
  scene.add(lightViolet);

  const lightCyan = new THREE.PointLight(0x06b6d4, 42, 40);
  lightCyan.position.set(6, -3, 7);
  scene.add(lightCyan);

  const lightPink = new THREE.PointLight(0xec4899, 26, 35);
  lightPink.position.set(2, 6, 4);
  scene.add(lightPink);

  // 1,100 3D Starfield / Nebula Particles
  const starCount = reducedMotionQuery.matches ? 450 : 1100;
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color('#8b5cf6'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#ec4899'),
    new THREE.Color('#a78bfa'),
    new THREE.Color('#e2e8f0')
  ];

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 42;
    positions[i3 + 1] = (Math.random() - 0.5) * 34;
    positions[i3 + 2] = (Math.random() - 0.5) * 28 - 4;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const glowTex = createGlowSpriteTexture();
  const starMat = new THREE.PointsMaterial({
    size: 0.24,
    map: glowTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Floating 3D Architectural Sculpture
  const sculpture = new THREE.Group();
  const isMobile = () => window.innerWidth < 900;
  sculpture.position.set(isMobile() ? 0 : 4.2, isMobile() ? 1.8 : 0.4, -2.5);
  scene.add(sculpture);

  const wireIco = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.1, 1),
    new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.16
    })
  );
  sculpture.add(wireIco);

  const knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.82, 0.18, 96, 16),
    new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x6d28d9,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.55
    })
  );
  sculpture.add(knot);

  const bgRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.018, 12, 96),
    new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.28
    })
  );
  bgRing.rotation.set(Math.PI * 0.36, Math.PI * 0.18, 0);
  sculpture.add(bgRing);

  let targetMouseX = 0;
  let targetMouseY = 0;
  let currentMouseX = 0;
  let currentMouseY = 0;
  let scrollPct = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    scrollPct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    sculpture.position.x = isMobile() ? 0 : 4.2;
  }, { passive: true });

  const clock = new THREE.Clock();
  let animId = null;

  function renderFrame() {
    if (document.hidden) {
      animId = null;
      return;
    }
    const t = clock.getElapsedTime();
    const speed = reducedMotionQuery.matches ? 0.05 : 1.0;

    currentMouseX += (targetMouseX - currentMouseX) * 0.05;
    currentMouseY += (targetMouseY - currentMouseY) * 0.05;

    camera.position.x = currentMouseX * 0.85;
    camera.position.y = -currentMouseY * 0.55 - scrollPct * 3.2;
    camera.position.z = 14 - scrollPct * 2.2;
    camera.lookAt(0, -scrollPct * 2.6, -2);

    starField.rotation.y = t * 0.018 * speed + currentMouseX * 0.08;
    starField.rotation.x = t * 0.008 * speed + scrollPct * 0.35;

    sculpture.rotation.y = t * 0.14 * speed + scrollPct * Math.PI * 1.2 + currentMouseX * 0.25;
    sculpture.rotation.x = t * 0.09 * speed - currentMouseY * 0.2;
    wireIco.rotation.z = -t * 0.08 * speed;
    knot.rotation.z = t * 0.2 * speed;
    bgRing.rotation.z = t * 0.25 * speed;

    // Subtle scroll-reactive accent lights
    lightCyan.position.y = Math.sin(t * 0.6) * 4 - scrollPct * 5;
    lightViolet.position.x = Math.cos(t * 0.45) * 6;

    renderer.render(scene, camera);
    animId = requestAnimationFrame(renderFrame);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && !animId) {
      clock.getDelta();
      renderFrame();
    }
  });

  renderFrame();
}

// ============================================================================
// PART B: Interactive 3D Tech-Stack Constellation Stage (Blender GLB + Raycaster)
// ============================================================================
function initTechConstellation() {
  const stage = document.getElementById('threeTechStage');
  const canvas = document.getElementById('threeTechCanvas');
  const nodeCard = document.getElementById('threeNodeCard');
  const autoBtn = document.getElementById('threeAutoBtn');
  const resetBtn = document.getElementById('threeResetBtn');
  if (!stage || !canvas) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    stage.style.display = 'none';
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, stage.clientWidth / Math.max(1, stage.clientHeight), 0.1, 100);
  camera.position.set(0, 0.3, 8.2);

  // Studio Lighting
  scene.add(new THREE.AmbientLight(0xc4b5fd, 1.1));
  const keyLight = new THREE.DirectionalLight(0x8b5cf6, 2.8);
  keyLight.position.set(-5, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x06b6d4, 3.2);
  rimLight.position.set(5, -3, 4);
  scene.add(rimLight);

  const coreLight = new THREE.PointLight(0x22d3ee, 10, 12);
  coreLight.position.set(0, 0, 0);
  scene.add(coreLight);

  const constellationGroup = new THREE.Group();
  constellationGroup.rotation.set(0.16, -0.35, 0);
  scene.add(constellationGroup);

  // Central Blender GLB Core Pivot
  const corePivot = new THREE.Group();
  constellationGroup.add(corePivot);

  function addFallbackCore() {
    const ico = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 0),
      new THREE.MeshStandardMaterial({
        color: 0x1e1b4b,
        metalness: 0.9,
        roughness: 0.2,
        emissive: 0x6d28d9,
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
      const normScale = 2.05 / maxDim;
      model.scale.setScalar(normScale);
      model.position.sub(center.multiplyScalar(normScale));
      corePivot.add(model);
    },
    undefined,
    () => addFallbackCore()
  );

  // 14 Interactive Tech Nodes
  const TECH_NODES = [
    { name: 'React 18', category: 'Frontend', color: '#06b6d4', detail: 'Component architecture, hooks & interactive SPA dashboards', match: 'React' },
    { name: 'Next.js', category: 'Frontend', color: '#06b6d4', detail: 'SSR/App Router full-stack web apps & edge deployments', match: 'Next.js' },
    { name: 'TypeScript', category: 'Frontend', color: '#06b6d4', detail: 'Strict type-safe full-stack monorepos & API contracts', match: 'TypeScript' },
    { name: 'Tailwind CSS', category: 'Frontend', color: '#06b6d4', detail: 'Responsive design systems & dark-neon glass UI', match: 'Tailwind CSS' },
    { name: 'Three.js', category: 'Frontend', color: '#06b6d4', detail: 'Real-time WebGL shaders, Blender GLB & 3D scenes', match: 'React' },
    { name: 'Spring Boot', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Java microservices, REST APIs & secure medical systems', match: 'Spring Boot' },
    { name: 'ASP.NET Core', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Enterprise .NET 8 C# APIs, EF Core & Razor solutions', match: 'C# / ASP.NET Core' },
    { name: 'Node.js', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Express v5, Prisma ORM & event-driven backend services', match: 'Node.js' },
    { name: 'PostgreSQL', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Relational schemas, ACID transactions & query tuning', match: 'PostgreSQL' },
    { name: 'MongoDB', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Flexible document stores & aggregation pipelines', match: 'MongoDB' },
    { name: 'Docker & K8s', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Containerized multi-service stacks & cluster orchestration', match: 'Docker' },
    { name: 'AWS', category: 'Backend & Cloud', color: '#8b5cf6', detail: 'Cloud hosting, storage & scalable infrastructure', match: 'AWS' },
    { name: 'Flutter & Kotlin', category: 'Mobile & AI', color: '#ec4899', detail: 'Cross-platform Flutter & native Android mobile apps', match: 'Flutter' },
    { name: 'Gemini / Groq AI', category: 'Mobile & AI', color: '#ec4899', detail: 'LLM agents, Qwen2-VL vision models & OCR automation', match: 'Python' }
  ];

  const nodeMeshes = [];
  const nodeEntries = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  TECH_NODES.forEach((spec, idx) => {
    const t = idx / (TECH_NODES.length - 1);
    const y = 1 - t * 2;
    const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * idx;
    const orbitR = 2.55 + (idx % 3) * 0.24;
    const pos = new THREE.Vector3(
      Math.cos(theta) * radiusAtY * orbitR,
      y * orbitR * 0.72,
      Math.sin(theta) * radiusAtY * orbitR
    );

    const col = new THREE.Color(spec.color);
    const geo = idx % 2 === 0
      ? new THREE.OctahedronGeometry(0.145, 0)
      : new THREE.IcosahedronGeometry(0.135, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.75,
      roughness: 0.18,
      emissive: col,
      emissiveIntensity: 0.85
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(pos);
    constellationGroup.add(mesh);

    const haloRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.008, 8, 28),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
    );
    haloRing.position.copy(pos);
    haloRing.rotation.set(idx * 0.5, idx * 0.7, 0);
    constellationGroup.add(haloRing);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
    const lineMat = new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.24 });
    const line = new THREE.Line(lineGeo, lineMat);
    constellationGroup.add(line);

    const sprite = createLabelSprite(spec.name, spec.color);
    sprite.position.set(pos.x, pos.y + 0.30, pos.z);
    constellationGroup.add(sprite);

    const entry = {
      ...spec,
      basePos: pos.clone(),
      mesh,
      haloRing,
      line,
      sprite,
      phase: idx * 0.65
    };
    mesh.userData.entry = entry;
    nodeMeshes.push(mesh);
    nodeEntries.push(entry);
  });

  // Expanding Energy Shockwaves on Node Click
  const shockwaves = [];
  function spawnShockwave(hexColor) {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(0.7, 0.025, 10, 48),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(hexColor),
        transparent: true,
        opacity: 0.9
      })
    );
    wave.rotation.x = Math.PI * 0.5;
    constellationGroup.add(wave);
    shockwaves.push({ mesh: wave, life: 0 });
  }

  // Highlight matching DOM .tech-icon badges below
  const allTechIcons = Array.from(document.querySelectorAll('#tech-skills .tech-icon'));
  let highlightTimer = null;
  function highlightDomIcon(matchName) {
    allTechIcons.forEach((el) => el.classList.remove('is-three-active'));
    if (!matchName) return;
    const target = allTechIcons.find((el) => (el.dataset.tooltip || '').toLowerCase() === matchName.toLowerCase());
    if (target) {
      target.classList.add('is-three-active');
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => target.classList.remove('is-three-active'), 2400);
    }
  }

  function updateHud(entry, isClick) {
    if (!nodeCard) return;
    if (!entry) {
      nodeCard.innerHTML =
        '<span class="three-node-cat">Interactive 3D Stack</span>' +
        '<h4>Drag to orbit 360&deg; &middot; Hover or click any node</h4>' +
        '<p>Real-time Blender GLB core + 14 interactive WebGL skill nodes.</p>';
      return;
    }
    nodeCard.innerHTML =
      `<span class="three-node-cat" style="color:${entry.color};border-color:${entry.color}55">${entry.category}</span>` +
      `<h4>${entry.name}</h4>` +
      `<p>${entry.detail}${isClick ? ' (Highlighted below)' : ''}</p>`;
  }

  // Pointer Orbit + Raycaster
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
      velY = dx * 0.006;
      velX = dy * 0.005;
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
        spawnShockwave(selectedEntry.color);
        updateHud(selectedEntry, true);
        highlightDomIcon(selectedEntry.match);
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

  // ResizeObserver for crisp WebGL canvas
  function syncSize() {
    const w = stage.clientWidth;
    const h = Math.max(1, stage.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  syncSize();
  if ('ResizeObserver' in window) {
    new ResizeObserver(syncSize).observe(stage);
  } else {
    window.addEventListener('resize', syncSize, { passive: true });
  }

  // IntersectionObserver GPU Auto-Pause
  let inView = true;
  let animId = null;
  const clock = new THREE.Clock();

  function animateStage() {
    if (!inView || document.hidden) {
      animId = null;
      return;
    }

    const t = clock.getElapsedTime();

    if (!isDragging) {
      constellationGroup.rotation.y += velY;
      constellationGroup.rotation.x = Math.max(-0.9, Math.min(0.9, constellationGroup.rotation.x + velX));
      velX *= 0.92;
      velY *= 0.92;
      if (autoRotate && !hoveredEntry) {
        constellationGroup.rotation.y += 0.0028;
      }
    }

    corePivot.rotation.y = t * 0.45;
    corePivot.rotation.x = Math.sin(t * 0.7) * 0.14;
    coreLight.intensity = 9 + Math.sin(t * 2.2) * 3;

    // Raycast hover check
    if (!isDragging && pointer.x > -2) {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(nodeMeshes, false);
      const nextHover = hits.length > 0 ? hits[0].object.userData.entry : null;
      if (nextHover !== hoveredEntry) {
        hoveredEntry = nextHover;
        canvas.style.cursor = hoveredEntry ? 'pointer' : 'grab';
        if (hoveredEntry) {
          updateHud(hoveredEntry, false);
        } else if (selectedEntry) {
          updateHud(selectedEntry, false);
        } else {
          updateHud(null, false);
        }
      }
    }

    // Animate nodes & beams
    nodeEntries.forEach((entry) => {
      const isHot = entry === hoveredEntry || entry === selectedEntry;
      const floatY = Math.sin(t * 1.4 + entry.phase) * 0.08;
      entry.mesh.position.y = entry.basePos.y + floatY;
      entry.mesh.rotation.y += 0.015;
      entry.mesh.rotation.x += 0.01;
      entry.haloRing.position.y = entry.mesh.position.y;
      entry.haloRing.rotation.z += 0.025;
      entry.sprite.position.y = entry.mesh.position.y + (isHot ? 0.36 : 0.30);

      const targetScale = isHot ? 1.45 : 1.0;
      entry.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
      entry.line.material.opacity += ((isHot ? 0.78 : 0.22) - entry.line.material.opacity) * 0.14;
      entry.haloRing.material.opacity += ((isHot ? 0.92 : 0.40) - entry.haloRing.material.opacity) * 0.14;
    });

    // Update shockwaves
    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.life += 0.032;
      const s = 1 + sw.life * 4.5;
      sw.mesh.scale.set(s, s, s);
      sw.mesh.material.opacity = Math.max(0, 0.9 * (1 - sw.life));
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

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      inView = entries[0].isIntersecting;
      if (inView && !document.hidden && !animId) {
        clock.getDelta();
        animateStage();
      }
    }, { threshold: 0.05 });
    io.observe(stage);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && inView && !animId) {
      clock.getDelta();
      animateStage();
    }
  });

  animateStage();
}

// Boot both WebGL systems cleanly
initCosmicBackdrop();
initTechConstellation();
