import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// bina.py (CamKesit) ile birebir kamera ve kat ölçüleri (Y yukarı, glTF uzayı)
const TARGET_Y = 16.04;
const POLAR_ANGLE = Math.PI / 3;          // 60° (yataydan 30° yukarıda izometrik açı)
const AZIMUTH_ANGLE = (38 * Math.PI) / 180;
const CAMERA_DIST = 120;
const FRUSTUM_HALF_H = 43.6904 / 2;       // 1600x1400 PNG ile aynı dikey ölçek
const HALF_X = 11.03;                     // 22/2 + 0.03 şerit taşması
const HALF_Z = 6.53;                      // 13/2 + 0.03 şerit taşması
const SLAB_MID_Y = 0.21;                  // 0.42 döşeme kalınlığının ortası
const EDGE_BLEND_NDC = 0.06;
const FLOOR_SLIDE = 7;                    // seçilen katın yana kayma payı (metre)
const FLOOR_LIFT = 1.2;                   // kayarken yükselme; zemin kat alttan kesilmesin

const FLOOR_SPECS = [
  { code: 'K3', nodeName: 'kat_K3', defaultY: 28.8 },
  { code: 'K2', nodeName: 'kat_K2', defaultY: 19.2 },
  { code: 'K1', nodeName: 'kat_K1', defaultY: 9.6 },
  { code: 'Z', nodeName: 'kat_Z', defaultY: 0.0 },
];

function hasWebGLSupport() {
  try {
    const testCanvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (testCanvas.getContext('webgl2') || testCanvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function initBina3D() {
  if (window.location.protocol === 'file:') return;
  if (!hasWebGLSupport()) return;

  const stage = document.getElementById('hero-stage');
  const modelBox = document.getElementById('bina-model-box');
  const canvasHost = document.getElementById('bina-canvas-host');
  const svg = document.getElementById('hero-leaders');
  if (!stage || !modelBox || !canvasHost || !svg) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();

  const initRect = modelBox.getBoundingClientRect();
  const initW = Math.max(1, Math.round(initRect.width || 520));
  const initH = Math.max(1, Math.round(initRect.height || 455));
  const initAspect = initW / initH;
  const initHalfW = FRUSTUM_HALF_H * initAspect;

  const camera = new THREE.OrthographicCamera(
    -initHalfW,
    initHalfW,
    FRUSTUM_HALF_H,
    -FRUSTUM_HALF_H,
    0.1,
    400
  );
  camera.position.set(
    CAMERA_DIST * Math.sin(POLAR_ANGLE) * Math.sin(AZIMUTH_ANGLE),
    TARGET_Y + CAMERA_DIST * Math.cos(POLAR_ANGLE),
    CAMERA_DIST * Math.sin(POLAR_ANGLE) * Math.cos(AZIMUTH_ANGLE)
  );
  camera.lookAt(0, TARGET_Y, 0);
  renderer.setSize(initW, initH, false);

  const hemiLight = new THREE.HemisphereLight(0xf8f6f1, 0xd4cfc4, 1.38);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfffcf7, 1.32);
  sunLight.position.set(-18.9, TARGET_Y + 41.7, 38.8);
  sunLight.target.position.set(0, TARGET_Y, 0);
  sunLight.castShadow = true;
  const shadowSize = window.innerWidth < 768 ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.left = -26;
  sunLight.shadow.camera.right = 26;
  sunLight.shadow.camera.top = 26;
  sunLight.shadow.camera.bottom = -26;
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 130;
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.04;
  scene.add(sunLight);
  scene.add(sunLight.target);

  const fillLight = new THREE.DirectionalLight(0xf4f1ea, 0.28);
  fillLight.position.set(24, TARGET_Y + 26, -28);
  scene.add(fillLight);

  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(0, TARGET_Y, 0);
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableRotate = true;
  controls.enableDamping = !reducedMotion;
  controls.dampingFactor = 0.08;
  controls.autoRotate = false;
  controls.minPolarAngle = POLAR_ANGLE;
  controls.maxPolarAngle = POLAR_ANGLE;
  controls.update();

  controls.addEventListener('start', () => {
    modelBox.classList.add('is-dragging');
  });
  controls.addEventListener('end', () => {
    modelBox.classList.remove('is-dragging');
  });

  const floorAnchors = FLOOR_SPECS.map((spec) => {
    const y = spec.defaultY + SLAB_MID_Y;
    return {
      code: spec.code,
      nodeName: spec.nodeName,
      corners: [
        new THREE.Vector3(HALF_X, y, -HALF_Z),
        new THREE.Vector3(-HALF_X, y, -HALF_Z),
        new THREE.Vector3(-HALF_X, y, HALF_Z),
        new THREE.Vector3(HALF_X, y, HALF_Z),
      ],
      node: null,
      offset: new THREE.Vector3(),
      goal: new THREE.Vector3(),
      group: svg.querySelector(`[data-leader="${spec.code}"]`),
      badge: stage.querySelector(`.floor-rail-item[data-floor="${spec.code}"] .floor-badge`),
    };
  });

  const projected = [
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
    new THREE.Vector3(),
  ];
  const blended = new THREE.Vector3();

  function updateLeaders() {
    if (window.getComputedStyle(svg).display === 'none') return;

    const stageRect = stage.getBoundingClientRect();
    const boxRect = modelBox.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0 || boxRect.width <= 0) return;

    svg.setAttribute('viewBox', `0 0 ${stageRect.width.toFixed(1)} ${stageRect.height.toFixed(1)}`);

    const boxOffsetX = boxRect.left - stageRect.left;
    const boxOffsetY = boxRect.top - stageRect.top;

    for (const item of floorAnchors) {
      if (!item.group || !item.badge) continue;

      let bestIdx = 0;
      let secondIdx = 1;
      let bestX = -Infinity;
      let secondX = -Infinity;

      for (let i = 0; i < 4; i++) {
        projected[i].copy(item.corners[i]).project(camera);
        const nx = projected[i].x;
        if (nx > bestX) {
          secondX = bestX;
          secondIdx = bestIdx;
          bestX = nx;
          bestIdx = i;
        } else if (nx > secondX) {
          secondX = nx;
          secondIdx = i;
        }
      }

      const diff = bestX - secondX;
      let finalNdcX;
      let finalNdcY;

      if (diff < EDGE_BLEND_NDC) {
        const alpha = 0.5 * (1 - diff / EDGE_BLEND_NDC);
        blended.lerpVectors(item.corners[bestIdx], item.corners[secondIdx], alpha).project(camera);
        finalNdcX = blended.x;
        finalNdcY = blended.y;
      } else {
        finalNdcX = projected[bestIdx].x;
        finalNdcY = projected[bestIdx].y;
      }

      const ptX = boxOffsetX + (finalNdcX * 0.5 + 0.5) * boxRect.width;
      const ptY = boxOffsetY + (0.5 - finalNdcY * 0.5) * boxRect.height;

      const badgeRect = item.badge.getBoundingClientRect();
      const lineStartX = badgeRect.left - stageRect.left - 10;
      const badgeCenterY = badgeRect.top - stageRect.top + badgeRect.height * 0.5;
      const elbowX = Math.max(ptX + 18, lineStartX - 24);

      const poly = item.group.querySelector('polyline');
      const dot = item.group.querySelector('circle');
      if (poly) {
        poly.setAttribute(
          'points',
          `${lineStartX.toFixed(1)},${badgeCenterY.toFixed(1)} ${elbowX.toFixed(1)},${badgeCenterY.toFixed(1)} ${ptX.toFixed(1)},${ptY.toFixed(1)}`
        );
      }
      if (dot) {
        dot.setAttribute('cx', ptX.toFixed(1));
        dot.setAttribute('cy', ptY.toFixed(1));
      }
    }
  }

  // Seçilen kat, ekranda etiketlere (sağa) en yakın duran bina ekseninde kayar
  function syncSelectedFloor() {
    const selected = svg.dataset.secili;
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const axis = Math.abs(right.x) >= Math.abs(right.z)
      ? new THREE.Vector3(Math.sign(right.x), 0, 0)
      : new THREE.Vector3(0, 0, Math.sign(right.z));
    for (const item of floorAnchors) {
      item.goal.set(0, 0, 0);
      if (item.code === selected) item.goal.copy(axis).multiplyScalar(FLOOR_SLIDE).setY(FLOOR_LIFT);
    }
    lastStep = performance.now();
    requestRender();
  }

  function stepFloors() {
    const now = performance.now();
    const k = reducedMotion ? 1 : 1 - Math.exp(-(now - lastStep) / 130);
    lastStep = now;
    for (const item of floorAnchors) {
      if (!item.node || item.offset.equals(item.goal)) continue;
      const before = item.offset.clone();
      item.offset.lerp(item.goal, k);
      if (item.offset.distanceTo(item.goal) < 0.01) item.offset.copy(item.goal);
      const delta = item.offset.clone().sub(before);
      item.node.position.add(delta);
      item.corners.forEach((c) => c.add(delta));
      dirty = true;
    }
  }

  let lastStep = 0;
  let rafId = 0;
  let dirty = false;
  const lastCamPos = new THREE.Vector3();

  function renderFrame() {
    rafId = 0;
    dirty = false;
    lastCamPos.copy(camera.position);
    controls.update();
    stepFloors();
    camera.updateMatrixWorld();
    renderer.render(scene, camera);
    updateLeaders();

    const moved = lastCamPos.distanceToSquared(camera.position) > 1e-8;
    if (dirty || moved) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function requestRender() {
    dirty = true;
    if (!rafId) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function handleResize() {
    const rect = modelBox.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const aspect = w / h;
    const halfW = FRUSTUM_HALF_H * aspect;

    camera.left = -halfW;
    camera.right = halfW;
    camera.top = FRUSTUM_HALF_H;
    camera.bottom = -FRUSTUM_HALF_H;
    camera.updateProjectionMatrix();

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    requestRender();
  }

  renderer.domElement.addEventListener('webglcontextlost', (ev) => {
    ev.preventDefault();
    modelBox.classList.remove('is-3d-ready', 'is-dragging');
  });

  const modelUrl = new URL('../assets/3d/bina.glb', import.meta.url).href;
  const loader = new GLTFLoader();
  loader.load(
    modelUrl,
    (gltf) => {
      const root = gltf.scene;
      scene.add(root);
      root.updateMatrixWorld(true);

      for (const item of floorAnchors) {
        const floorNode = root.getObjectByName(item.nodeName);
        if (floorNode) {
          item.node = floorNode;
          const y = floorNode.position.y + SLAB_MID_Y;
          for (const c of item.corners) {
            c.y = y;
          }
        }
      }

      const meshes = [];
      root.traverse((obj) => {
        if (obj.isMesh) {
          meshes.push(obj);
        }
      });

      const edgeMatStructure = new THREE.LineBasicMaterial({
        color: 0x1c1f1e,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const edgeMatDetail = new THREE.LineBasicMaterial({
        color: 0x1c1f1e,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      });

      for (const mesh of meshes) {
        const isShaft = mesh.name.includes('asansor_saft');
        const isDetail = mesh.name.includes('mobilya') || mesh.name.includes('serit');

        mesh.castShadow = !isShaft;
        mesh.receiveShadow = !isShaft;

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) {
          if (m && 'roughness' in m) {
            m.roughness = Math.max(m.roughness ?? 0.88, 0.84);
            m.metalness = 0;
          }
        }

        if (!isShaft && mesh.geometry) {
          const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 35);
          const edgeLines = new THREE.LineSegments(
            edgesGeo,
            isDetail ? edgeMatDetail : edgeMatStructure
          );
          edgeLines.renderOrder = 1;
          mesh.add(edgeLines);
        }
      }

      canvasHost.appendChild(renderer.domElement);
      handleResize();
      controls.update();
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      updateLeaders();

      modelBox.classList.add('is-3d-ready');

      controls.addEventListener('change', requestRender);
      svg.addEventListener('kat-secildi', syncSelectedFloor);
      syncSelectedFloor();
      modelBox.addEventListener('keydown', (ev) => {
        if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
        ev.preventDefault();
        const delta = ev.key === 'ArrowLeft' ? 0.24 : -0.24;
        const offset = camera.position.clone().sub(controls.target);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), delta);
        camera.position.copy(controls.target).add(offset);
        camera.lookAt(controls.target);
        controls.update();
        requestRender();
      });
      window.addEventListener('resize', handleResize, { passive: true });
      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(handleResize);
        ro.observe(modelBox);
      }
    },
    undefined,
    () => {
      renderer.dispose();
    }
  );
}

initBina3D();
