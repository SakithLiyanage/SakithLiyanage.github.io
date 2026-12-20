import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  hasWebGL,
  getAdaptiveDPR,
  createGlowSpriteTexture,
  disposeObject3D,
  reducedMotionQuery
} from './utils.js';

export function initHeroScene(canvas) {
  if (!canvas || !hasWebGL()) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
  } catch (_) {
    return null;
  }

  document.body.classList.add('three-active');
  renderer.setPixelRatio(getAdaptiveDPR(1.75));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x07090f, 0.024);

  // Studio PMREM reflections for crisp metallic/glass highlights
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 0.6, 14.2);

  // Cinematic 3-Point Electric Blue & Cyan Lighting
  scene.add(new THREE.AmbientLight(0x93c5fd, 0.45));

  const keyBlue = new THREE.PointLight(0x3b82f6, 55, 48);
  keyBlue.position.set(-7, 6, 7);
  scene.add(keyBlue);

  const rimCyan = new THREE.PointLight(0x06b6d4, 62, 48);
  rimCyan.position.set(8, -2, 8);
  scene.add(rimCyan);

  const topFill = new THREE.DirectionalLight(0x60a5fa, 1.35);
  topFill.position.set(2, 10, 6);
  scene.add(topFill);

  const isSmall = () => window.innerWidth < 860;

  // =========================================================================
  // 1. Custom GLSL Cyber-Architectural Horizon Wave Grid
  // =========================================================================
  const gridUniforms = {
    uTime: { value: 0 },
    uPointer: { value: new THREE.Vector2(0, 0) },
    uScroll: { value: 0 },
    uColorA: { value: new THREE.Color('#3b82f6') },
    uColorB: { value: new THREE.Color('#06b6d4') }
  };

  const gridGeo = new THREE.PlaneGeometry(76, 76, 60, 60);
  gridGeo.rotateX(-Math.PI * 0.5);
  const gridMat = new THREE.ShaderMaterial({
    uniforms: gridUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: `
      uniform float uTime;
      uniform vec2 uPointer;
      varying vec3 vWorldPos;
      varying float vElev;
      void main() {
        vec3 p = position;
        float dist = length(p.xz);
        float wave = sin(p.x * 0.28 + uTime * 0.9) * cos(p.z * 0.24 - uTime * 0.7) * 0.52;
        float ripple = sin(dist * 0.55 - uTime * 1.4) * 0.22 * exp(-dist * 0.04);
        p.y += wave + ripple + uPointer.y * 0.35;
        vElev = wave + ripple;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uScroll;
      varying vec3 vWorldPos;
      varying float vElev;
      void main() {
        vec2 coord = vWorldPos.xz * 0.55;
        vec2 grid = abs(fract(coord - 0.5) - 0.5) / fwidth(coord);
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);
        float distFade = exp(-length(vWorldPos.xz) * 0.058);
        float crest = smoothstep(-0.3, 0.55, vElev);
        vec3 col = mix(uColorA, uColorB, crest);
        float alpha = line * distFade * (0.28 + crest * 0.24) * (1.0 - uScroll * 0.35);
        if (alpha < 0.008) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `
  });
  const horizonGrid = new THREE.Mesh(gridGeo, gridMat);
  horizonGrid.position.set(0, -5.2, -10);
  scene.add(horizonGrid);

  // =========================================================================
  // 2. Sculptural Architectural Reactor Centerpiece (Fresnel Shader + Physical Metal)
  // =========================================================================
  const sculpture = new THREE.Group();
  sculpture.position.set(isSmall() ? 0 : 4.5, isSmall() ? 1.5 : 0.25, -2.4);
  scene.add(sculpture);

  // Inner GLSL Fresnel Energy Sphere
  const fresnelUniforms = {
    uTime: { value: 0 },
    uCoreColor: { value: new THREE.Color('#0b1636') },
    uRimColor: { value: new THREE.Color('#06b6d4') },
    uAccentColor: { value: new THREE.Color('#3b82f6') }
  };
  const fresnelCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 3),
    new THREE.ShaderMaterial({
      uniforms: fresnelUniforms,
      transparent: true,
      vertexShader: `
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          vec3 p = position;
          float n = sin(p.x * 4.2 + uTime * 1.6) * cos(p.y * 4.2 - uTime * 1.2) * sin(p.z * 4.2 + uTime);
          p += normal * n * 0.045;
          vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uCoreColor;
        uniform vec3 uRimColor;
        uniform vec3 uAccentColor;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vViewDir;
        void main() {
          float fresnel = pow(1.0 - max(dot(vNormal, vViewDir), 0.0), 2.4);
          float pulse = 0.78 + 0.22 * sin(uTime * 2.1);
          vec3 col = mix(uCoreColor, mix(uAccentColor, uRimColor, fresnel), fresnel * pulse);
          gl_FragColor = vec4(col, 0.92);
        }
      `
    })
  );
  sculpture.add(fresnelCore);

  // Armored Brushed Titanium Octahedral Chassis
  const monolithShell = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.32, 0),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b1222,
      metalness: 0.94,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.28,
      wireframe: true
    })
  );
  sculpture.add(monolithShell);

  // Geodesic Architectural Wireframe Lattice
  const wireLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.18, 1),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.18
    })
  );
  sculpture.add(wireLattice);

  // Three Precision Counter-Rotating Gyroscopic Rings
  const ringMatA = new THREE.MeshPhysicalMaterial({
    color: 0x1e293b,
    metalness: 0.95,
    roughness: 0.16,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.45
  });
  const ringMatB = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    transparent: true,
    opacity: 0.55
  });

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.026, 14, 110), ringMatA);
  ringOuter.rotation.set(Math.PI * 0.34, Math.PI * 0.16, 0);
  sculpture.add(ringOuter);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.015, 12, 96), ringMatB);
  ringMid.rotation.set(-Math.PI * 0.28, Math.PI * 0.35, 0);
  sculpture.add(ringMid);

  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.018, 12, 80), ringMatA);
  ringInner.rotation.set(Math.PI * 0.14, -Math.PI * 0.42, 0);
  sculpture.add(ringInner);

  // 8 Floating Architectural Data Shards orbiting the sculpture
  const shards = [];
  const shardGeo = new THREE.OctahedronGeometry(0.11, 0);
  for (let i = 0; i < 8; i++) {
    const isCyan = i % 2 === 0;
    const shard = new THREE.Mesh(
      shardGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        metalness: 0.9,
        roughness: 0.15,
        emissive: isCyan ? 0x06b6d4 : 0x3b82f6,
        emissiveIntensity: 0.95
      })
    );
    const angle = (i / 8) * Math.PI * 2;
    const radius = 2.6 + (i % 3) * 0.42;
    const yOff = ((i % 4) - 1.5) * 0.65;
    shard.userData = { angle, radius, yOff, speed: 0.25 + (i % 3) * 0.1 };
    sculpture.add(shard);
    shards.push(shard);
  }

  // =========================================================================
  // 3. Scroll-Depth 3D Architectural Portal Tunnel
  // =========================================================================
  const tunnelGroup = new THREE.Group();
  scene.add(tunnelGroup);
  const tunnelFrames = [];
  const frameCount = isSmall() ? 4 : 7;
  for (let i = 0; i < frameCount; i++) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(4.6 + i * 0.35, 4.66 + i * 0.35, 6),
      new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x3b82f6 : 0x06b6d4,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.11
      })
    );
    ring.position.set(0, -i * 1.15, -10 - i * 6.5);
    ring.rotation.z = i * 0.28;
    tunnelGroup.add(ring);
    tunnelFrames.push(ring);
  }

  // =========================================================================
  // 4. Multi-Layer Volumetric Starfield
  // =========================================================================
  const starCount = reducedMotionQuery.matches ? 300 : (isSmall() ? 480 : 1100);
  const positions = new Float32Array(starCount * 3);
  const colors = new Float32Array(starCount * 3);
  const palette = [
    new THREE.Color('#3b82f6'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#38bdf8'),
    new THREE.Color('#94a3b8'),
    new THREE.Color('#f8fafc')
  ];

  for (let i = 0; i < starCount; i++) {
    const i3 = i * 3;
    positions[i3] = (Math.random() - 0.5) * 52;
    positions[i3 + 1] = (Math.random() - 0.5) * 38;
    positions[i3 + 2] = (Math.random() - 0.5) * 46 - 10;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i3] = c.r;
    colors[i3 + 1] = c.g;
    colors[i3 + 2] = c.b;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const glowTex = createGlowSpriteTexture();
  const starField = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      size: 0.22,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  scene.add(starField);

  // Interactive Click Pulse Waves in World Space
  const pulseWaves = [];
  function emitPulseWave() {
    if (reducedMotionQuery.matches || pulseWaves.length > 3) return;
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(1.1, 0.025, 10, 64),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.75 })
    );
    wave.position.copy(sculpture.position);
    wave.rotation.set(Math.PI * 0.2, Math.PI * 0.1, 0);
    scene.add(wave);
    pulseWaves.push({ mesh: wave, life: 0 });
  }

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let scrollPct = 0;
  let smoothScroll = 0;

  const onMouseMove = (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetY = (e.clientY / window.innerHeight - 0.5) * 2;
  };

  const onClick = (e) => {
    if (window.scrollY < window.innerHeight * 0.85 && !e.target.closest('a,button,input,textarea,.hero-terminal')) {
      emitPulseWave();
    }
  };

  const onScroll = () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    scrollPct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
  };

  const onResize = () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(getAdaptiveDPR(1.75));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
  };

  window.addEventListener('mousemove', onMouseMove, { passive: true });
  window.addEventListener('click', onClick, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize, { passive: true });
  onScroll();

  const clock = new THREE.Clock();
  let animId = null;

  function renderFrame() {
    if (document.hidden) {
      animId = null;
      return;
    }
    const t = clock.getElapsedTime();
    const speed = reducedMotionQuery.matches ? 0.08 : 1.0;

    curX += (targetX - curX) * 0.048;
    curY += (targetY - curY) * 0.048;
    smoothScroll += (scrollPct - smoothScroll) * 0.065;

    gridUniforms.uTime.value = t * speed;
    gridUniforms.uPointer.value.set(curX, curY);
    gridUniforms.uScroll.value = smoothScroll;
    fresnelUniforms.uTime.value = t * speed;

    // Multi-stage scroll-choreographed 3D camera journey
    const camX = curX * 0.85 + Math.sin(smoothScroll * Math.PI * 1.5) * (isSmall() ? 0.4 : 1.65);
    const camY = 0.6 - curY * 0.52 - smoothScroll * 4.4;
    const camZ = 14.2 - smoothScroll * 10.5;
    camera.position.set(camX, camY, camZ);
    camera.lookAt(
      Math.sin(smoothScroll * Math.PI) * 0.8,
      -smoothScroll * 4.0,
      -3.5 - smoothScroll * 14.0
    );

    // Sculpture choreography: prominent in Hero, then gracefully recedes into deep ambient space on scroll
    const heroFade = Math.max(0, 1 - smoothScroll * 3.8);
    const baseSculptX = isSmall() ? 0 : 4.5;
    sculpture.position.x = baseSculptX + (1 - heroFade) * (isSmall() ? 0 : 3.2);
    sculpture.position.y = (isSmall() ? 1.5 : 0.25) - smoothScroll * 1.4 + Math.sin(t * 0.9) * 0.14;
    sculpture.position.z = -2.4 - (1 - heroFade) * 14.5;
    const scScale = 0.55 + heroFade * 0.45;
    sculpture.scale.setScalar(scScale);
    sculpture.rotation.y = t * 0.14 * speed + smoothScroll * Math.PI * 1.6 + curX * 0.28;
    sculpture.rotation.x = t * 0.07 * speed - curY * 0.18;

    monolithShell.rotation.y = -t * 0.24 * speed;
    monolithShell.rotation.x = t * 0.12 * speed;
    wireLattice.rotation.z = -t * 0.09 * speed;
    ringOuter.rotation.z = t * 0.26 * speed;
    ringMid.rotation.z = -t * 0.34 * speed;
    ringInner.rotation.x = t * 0.29 * speed;

    shards.forEach((s, idx) => {
      const a = s.userData.angle + t * s.userData.speed * speed;
      const r = s.userData.radius + Math.sin(t * 1.1 + idx) * 0.12;
      s.position.set(Math.cos(a) * r, s.userData.yOff + Math.sin(t * 1.4 + idx) * 0.18, Math.sin(a) * r);
      s.rotation.y += 0.02 * speed;
      s.rotation.x += 0.014 * speed;
    });

    tunnelFrames.forEach((frame, idx) => {
      frame.rotation.z = idx * 0.28 + t * 0.05 * (idx % 2 === 0 ? 1 : -1) * speed + smoothScroll * 1.1;
      frame.material.opacity = 0.07 + Math.sin(t * 0.9 + idx * 0.8) * 0.03 + smoothScroll * 0.08;
    });

    starField.rotation.y = t * 0.012 * speed + curX * 0.05;
    starField.rotation.x = t * 0.005 * speed + smoothScroll * 0.22;

    keyBlue.position.x = -7 + curX * 3.5 + Math.cos(t * 0.4) * 2.2;
    rimCyan.position.y = -2 - curY * 3.0 + Math.sin(t * 0.55) * 2.8 - smoothScroll * 4.5;

    for (let i = pulseWaves.length - 1; i >= 0; i--) {
      const pw = pulseWaves[i];
      pw.life += 0.022;
      const sc = 1 + pw.life * 6.5;
      pw.mesh.scale.set(sc, sc, sc);
      pw.mesh.material.opacity = Math.max(0, 0.75 * (1 - pw.life));
      if (pw.life >= 1) {
        scene.remove(pw.mesh);
        pw.mesh.geometry.dispose();
        pw.mesh.material.dispose();
        pulseWaves.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
    animId = requestAnimationFrame(renderFrame);
  }

  const onVisibility = () => {
    if (!document.hidden && !animId) {
      clock.getDelta();
      renderFrame();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  renderFrame();

  return {
    destroy() {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      disposeObject3D(scene);
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    }
  };
}
