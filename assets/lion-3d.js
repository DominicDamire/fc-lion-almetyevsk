import * as THREE from 'three';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

/**
 * FC Lion Hero 3D Orbital Universe + Scroll-Illuminated Journey Track
 * - Zero floating 3D ball (removed per user request)
 * - Rich multi-plane 3D metallic & glass orbital rings, floating faceted crystals,
 *   and luminous studio halo floating BEHIND the crisp glossy FC Lion crest
 */

function createStudioLighting(scene) {
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3.8, 4.4, 5.4);
  scene.add(key);

  const cyanFill = new THREE.DirectionalLight(0x5ad6ff, 1.55);
  cyanFill.position.set(-4.6, -1.4, 3.2);
  scene.add(cyanFill);

  const violetRim = new THREE.DirectionalLight(0x6c5bff, 2.0);
  violetRim.position.set(-1.6, 4.2, -4.4);
  scene.add(violetRim);

  const bounce = new THREE.HemisphereLight(0xf3f9ff, 0x2d58b8, 0.78);
  scene.add(bounce);
}

export function mountHeroCrest3D(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'crest-3d-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.prepend(canvas);

  const crestImg = container.querySelector('.crest-hero-img');
  const floatCards = Array.from(container.querySelectorAll('.hero-orbit-card'));

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
  } catch (e) {
    console.warn('[FC Lion 3D] WebGL unavailable:', e);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  createStudioLighting(scene);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
  camera.position.set(0, 0, 6.3);

  const bgRig = new THREE.Group();
  bgRig.position.y = 0.36;
  scene.add(bgRig);

  // 1. Frosted crystal glass pedestal disc directly behind the crisp crest
  const haloDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.18, 0.045, 80),
    new THREE.MeshPhysicalMaterial({
      color: 0xeef7ff,
      metalness: 0.06,
      roughness: 0.16,
      transparent: true,
      opacity: 0.50,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );
  haloDisc.rotation.x = Math.PI / 2;
  haloDisc.position.z = -0.58;
  bgRig.add(haloDisc);

  // 2. Four Layered 3D Orbital Rings (Crest Royal Purple, Electric Cobalt, Ice Cyan, Brushed Chrome)
  const ringPurple = new THREE.Mesh(
    new THREE.TorusGeometry(1.52, 0.025, 28, 140),
    new THREE.MeshPhysicalMaterial({
      color: 0x5c49f0,
      metalness: 0.78,
      roughness: 0.15,
      clearcoat: 0.96,
      transparent: true,
      opacity: 0.76,
    })
  );
  ringPurple.rotation.set(0.36, -0.32, 0);
  bgRig.add(ringPurple);

  const ringCyan = new THREE.Mesh(
    new THREE.TorusGeometry(1.34, 0.018, 24, 128),
    new THREE.MeshPhysicalMaterial({
      color: 0x1ea9ec,
      metalness: 0.74,
      roughness: 0.14,
      clearcoat: 0.94,
      transparent: true,
      opacity: 0.80,
    })
  );
  ringCyan.rotation.set(-0.42, 0.38, 0.25);
  bgRig.add(ringCyan);

  const ringCobalt = new THREE.Mesh(
    new THREE.TorusGeometry(1.66, 0.012, 20, 140),
    new THREE.MeshPhysicalMaterial({
      color: 0x1659db,
      metalness: 0.82,
      roughness: 0.16,
      transparent: true,
      opacity: 0.45,
    })
  );
  ringCobalt.rotation.set(0.75, 0.22, -0.4);
  bgRig.add(ringCobalt);

  const ringChrome = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.012, 20, 110),
    new THREE.MeshPhysicalMaterial({
      color: 0xe2eeff,
      metalness: 0.92,
      roughness: 0.12,
      transparent: true,
      opacity: 0.85,
    })
  );
  ringChrome.rotation.set(0.18, 0.26, 0);
  bgRig.add(ringChrome);

  // 3. Rich Field of Orbiting 3D Crystalline Prisms, Faceted Gems & Luminous Metallic Spheres
  const orbiterGroup = new THREE.Group();
  bgRig.add(orbiterGroup);

  const crystalSpecs = [
    { type: 'oct', r: 1.52, ang: 0.35, y: 0.22, z: -0.15, size: 0.092, color: 0x5c49f0, speed: 0.28 },
    { type: 'oct', r: 1.52, ang: 2.30, y: -0.18, z: 0.20, size: 0.082, color: 0x1ea9ec, speed: 0.28 },
    { type: 'oct', r: 1.52, ang: 4.35, y: 0.16, z: -0.12, size: 0.078, color: 0x1659db, speed: 0.28 },
    { type: 'oct', r: 1.34, ang: 1.25, y: -0.26, z: -0.24, size: 0.068, color: 0x7ce2fc, speed: -0.24 },
    { type: 'oct', r: 1.34, ang: 3.35, y: 0.28, z: 0.14,  size: 0.074, color: 0x6f5dff, speed: -0.24 },
    { type: 'oct', r: 1.34, ang: 5.40, y: -0.12, z: -0.20, size: 0.065, color: 0x24a4ea, speed: -0.24 },
    { type: 'sph', r: 1.66, ang: 0.95, y: 0.32, z: -0.30, size: 0.048, color: 0x9ce7fc, speed: 0.19 },
    { type: 'sph', r: 1.66, ang: 2.85, y: -0.30, z: -0.18, size: 0.052, color: 0x7a68ff, speed: 0.19 },
    { type: 'sph', r: 1.66, ang: 4.85, y: 0.12, z: 0.16,  size: 0.044, color: 0xdcebff, speed: 0.19 },
    { type: 'ico', r: 1.16, ang: 1.95, y: 0.18, z: -0.35, size: 0.060, color: 0x38b6f2, speed: -0.32 },
    { type: 'ico', r: 1.16, ang: 5.10, y: -0.22, z: -0.30, size: 0.056, color: 0x5846ec, speed: -0.32 },
  ];

  const orbiters = crystalSpecs.map((s) => {
    const geom =
      s.type === 'sph'
        ? new THREE.SphereGeometry(s.size, 20, 20)
        : s.type === 'ico'
          ? new THREE.IcosahedronGeometry(s.size, 0)
          : new THREE.OctahedronGeometry(s.size, 0);
    const mat = new THREE.MeshPhysicalMaterial({
      color: s.color,
      metalness: s.type === 'sph' ? 0.85 : 0.60,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const mesh = new THREE.Mesh(geom, mat);
    mesh.userData = s;
    orbiterGroup.add(mesh);
    return mesh;
  });

  container.classList.add('is-3d-ready');

  // Sleek 3D Sculpted Metallic-Clearcoat Connector Filaments (matching exact 3D ring gauge, tucked cleanly behind crest & cards!)
  const tetherGroup = new THREE.Group();
  scene.add(tetherGroup);

  const armColors = [0x1ea9ec, 0x5c49f0, 0x1659db];
  const armCoreMats = armColors.map((hex) => new THREE.MeshPhysicalMaterial({
    color: hex,
    emissive: hex,
    emissiveIntensity: 0.16,
    metalness: 0.76,
    roughness: 0.14,
    clearcoat: 0.98,
    clearcoatRoughness: 0.08,
  }));

  const armPulses = armColors.map((hex) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.044, 20, 20),
      new THREE.MeshPhysicalMaterial({
        color: 0xeafcff,
        emissive: hex,
        emissiveIntensity: 0.90,
        metalness: 0.30,
        roughness: 0.08,
        clearcoat: 1.0,
      })
    );
    tetherGroup.add(orb);
    return orb;
  });

  let armMeshes = [];
  let armCurves = [];

  function pxToWorld(px, py, boxW, boxH, targetZ = 0) {
    const dist = camera.position.z - targetZ;
    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * dist;
    const visW = visH * (boxW / boxH);
    return new THREE.Vector3(
      (px / boxW - 0.5) * visW,
      (0.5 - py / boxH) * visH,
      targetZ
    );
  }

  function rebuild3DConnectors() {
    if (!crestImg || floatCards.length < 3) return;
    const prevCrestTf = crestImg.style.transform;
    const prevFx = floatCards.map((c) => c.style.getPropertyValue('--fx'));
    const prevFy = floatCards.map((c) => c.style.getPropertyValue('--fy'));
    crestImg.style.transform = 'none';
    floatCards.forEach((c) => {
      c.style.setProperty('--fx', '0px');
      c.style.setProperty('--fy', '0px');
    });

    const box = canvas.getBoundingClientRect();
    const w = Math.max(box.width, 1);
    const h = Math.max(box.height, 1);
    const cRect = crestImg.getBoundingClientRect();
    const cx = cRect.left - box.left + cRect.width * 0.5;
    const cy = cRect.top - box.top + cRect.height * 0.52;

    // Keep Three.js 3D orbital rings dead-centered behind the crest and dynamically fitted inside the canvas so rings NEVER clip on any viewport!
    const hubWorld = pxToWorld(cx, cy, w, h, 0);
    bgRig.position.x = hubWorld.x;
    bgRig.position.y = hubWorld.y;

    const visH = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
    const visW = visH * (w / h);
    const maxTop = visH * 0.5 - hubWorld.y;
    const maxBottom = visH * 0.5 + hubWorld.y;
    const maxSide = visW * 0.5 - Math.abs(hubWorld.x);
    const safeRadius = Math.max(0.6, Math.min(maxTop, maxBottom, maxSide) * 0.90);
    const rigScale = Math.min(0.96, Math.max(0.55, safeRadius / 1.78));
    bgRig.scale.setScalar(rigScale);

    // Clear old 3D tube geometries cleanly
    armMeshes.forEach((m) => {
      tetherGroup.remove(m);
      m.geometry.dispose();
    });
    armMeshes = [];
    armCurves = [];

    floatCards.forEach((card, idx) => {
      const r = card.getBoundingClientRect();
      // Connect cleanly right BEHIND each card's inner body so the 3D filament disappears seamlessly into the back of the card
      const cardCenterX = r.left - box.left + r.width * 0.5;
      const cardCenterY = r.top - box.top + r.height * 0.5;

      const startW = pxToWorld(cx, cy, w, h, -0.44);
      const endW = pxToWorld(cardCenterX, cardCenterY, w, h, -0.36);

      const dir = new THREE.Vector3().subVectors(endW, startW);
      const len = dir.length() || 1;
      dir.normalize();
      const perp = new THREE.Vector3(-dir.y, dir.x, 0);

      // Clean, subtle architectural 3D curve behind the rings (z = -0.44..-0.36, never colliding with front rings!)
      const bend = idx === 0 ? -0.14 : idx === 1 ? 0.14 : 0;
      const ctrl1 = startW.clone().lerp(endW, 0.38).addScaledVector(perp, bend);
      ctrl1.z = -0.40;
      const ctrl2 = startW.clone().lerp(endW, 0.72).addScaledVector(perp, bend * 0.55);
      ctrl2.z = -0.38;

      const curve = new THREE.CatmullRomCurve3([startW, ctrl1, ctrl2, endW]);
      armCurves.push(curve);

      // Single sleek 3D metallic-clearcoat filament matching the exact gauge of the 3D orbital rings (0.022)
      const coreGeo = new THREE.TubeGeometry(curve, 44, 0.022, 16, false);
      const coreMesh = new THREE.Mesh(coreGeo, armCoreMats[idx % armCoreMats.length]);
      tetherGroup.add(coreMesh);
      armMeshes.push(coreMesh);
    });

    crestImg.style.transform = prevCrestTf;
    floatCards.forEach((c, i) => {
      if (prevFx[i]) c.style.setProperty('--fx', prevFx[i]);
      if (prevFy[i]) c.style.setProperty('--fy', prevFy[i]);
    });
  }

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;

  window.addEventListener('mousemove', (e) => {
    const rect = container.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    targetX = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.45), -1, 1);
    targetY = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.45), -1, 1);
  }, { passive: true });

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(Math.round(rect.width), 100);
    const h = Math.max(Math.round(rect.height), 100);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    rebuild3DConnectors();
  }
  resize();
  new ResizeObserver(resize).observe(container);
  if (crestImg && !crestImg.complete) {
    crestImg.addEventListener('load', rebuild3DConnectors, { once: true });
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    curX += (targetX - curX) * Math.min(1, dt * 5.0);
    curY += (targetY - curY) * Math.min(1, dt * 5.0);

    if (!reducedMotion) {
      ringPurple.rotation.z = t * 0.22;
      ringPurple.rotation.y = -0.32 + curX * 0.36;
      ringPurple.rotation.x = 0.36 + curY * 0.28;

      ringCyan.rotation.z = -t * 0.28;
      ringCyan.rotation.y = 0.38 - curX * 0.28;
      ringCyan.rotation.x = -0.42 - curY * 0.22;

      ringCobalt.rotation.z = t * 0.14;
      ringCobalt.rotation.y = 0.22 + curX * 0.22;
      ringCobalt.rotation.x = 0.75 + curY * 0.18;

      ringChrome.rotation.z = -t * 0.16;
      ringChrome.rotation.y = 0.26 + curX * 0.18;

      haloDisc.rotation.y = curX * 0.16;
      haloDisc.rotation.x = Math.PI / 2 + curY * 0.16;

      orbiters.forEach((m, i) => {
        const s = m.userData;
        const a = s.ang + t * s.speed;
        m.position.set(
          Math.cos(a) * s.r,
          Math.sin(a) * s.r * 0.88 + s.y * 0.22,
          Math.sin(a * 1.4) * 0.36 + s.z
        );
        m.rotation.set(t * 0.7 + i, t * 1.0 + i, 0);
      });

      // Subtle unified 3D tilt on the sculpted connector arms matching mouse depth
      tetherGroup.rotation.y = curX * 0.08;
      tetherGroup.rotation.x = -curY * 0.06;

      // Animate 3D glowing crystal orbs gliding along each real 3D tube arm from the FC Lion Crest into each card
      armCurves.forEach((curve, idx) => {
        const orb = armPulses[idx];
        if (!orb) return;
        const u = (t * 0.44 + idx * 0.333) % 1;
        curve.getPointAt(u, orb.position);
        const s = 0.72 + Math.sin(u * Math.PI) * 0.48;
        orb.scale.setScalar(s);
      });

      if (crestImg) {
        const floatY = Math.sin(t * 1.45) * 4;
        const rotY = curX * 8.5;
        const rotX = -curY * 6.5;
        crestImg.style.transform = `perspective(1100px) translate3d(0, ${floatY.toFixed(2)}px, 32px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
      }

      // Gentle subtle breathing via CSS custom properties so CSS hover/tilt/press transforms work cleanly at 60fps!
      floatCards.forEach((card, idx) => {
        const dx = curX * 3.5;
        const dy = curY * 2.5 + Math.sin(t * 1.2 + idx * 2.09) * 2.2;
        card.style.setProperty('--fx', `${dx.toFixed(1)}px`);
        card.style.setProperty('--fy', `${dy.toFixed(1)}px`);
      });
    }

    renderer.render(scene, camera);
  }
  animate();
}

export function mountJourneyScrollTrack() {
  const journeyEl = document.getElementById('journey-canvas');
  const svgEl = document.getElementById('journey-svg');
  const progressPath = document.getElementById('journey-path-progress');
  const traveler = document.getElementById('journey-traveler');
  const stations = Array.from(document.querySelectorAll('[data-journey-station]'));
  const pins = Array.from(document.querySelectorAll('[data-journey-pin]'));
  if (!journeyEl || !svgEl || !progressPath) return;

  const totalLen = progressPath.getTotalLength();
  progressPath.style.strokeDasharray = `${totalLen}`;
  progressPath.style.strokeDashoffset = `${totalLen}`;

  let pinnedTarget = null;
  let curU = 0.08;

  function placeAt(u) {
    const clamped = Math.max(0, Math.min(1, u));
    progressPath.style.strokeDashoffset = `${totalLen * (1 - clamped)}`;

    if (traveler && window.innerWidth > 920) {
      const vb = svgEl.viewBox.baseVal;
      const pt = progressPath.getPointAtLength(clamped * totalLen);
      const pctX = (pt.x / Math.max(vb.width, 1)) * 100;
      const pctY = (pt.y / Math.max(vb.height, 1)) * 100;
      traveler.style.left = `${pctX.toFixed(2)}%`;
      traveler.style.top = `${pctY.toFixed(2)}%`;
    }

    stations.forEach((card) => {
      const stop = parseFloat(card.dataset.journeyStop || '0');
      card.classList.toggle('is-ball-near', Math.abs(clamped - stop) < 0.16);
    });
    pins.forEach((pin) => {
      const stop = parseFloat(pin.dataset.journeyPin || '0');
      pin.classList.toggle('is-passed', clamped >= stop - 0.04);
      pin.classList.toggle('is-active', Math.abs(clamped - stop) < 0.14);
    });
  }

  // Click any station or numbered map pin to jump the FC Lion Journey Marker right to that milestone!
  const bindJump = (el, stopVal) => {
    el.addEventListener('click', () => {
      pinnedTarget = parseFloat(stopVal);
      placeAt(pinnedTarget);
    });
  };
  stations.forEach((c) => bindJump(c, c.dataset.journeyStop || '0'));
  pins.forEach((p) => bindJump(p, p.dataset.journeyPin || '0'));

  function onScroll() {
    pinnedTarget = null;
    const rect = journeyEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const start = vh * 0.70;
    const end = vh * 0.36;
    const span = Math.max(1, rect.height + start - end);
    const u = Math.max(0.05, Math.min(0.98, (start - rect.top) / span));
    curU = u;
    placeAt(curU);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => placeAt(pinnedTarget !== null ? pinnedTarget : curU));
  onScroll();
}
