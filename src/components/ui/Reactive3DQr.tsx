import React, { useEffect, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import QRCode from 'qrcode';
import * as THREE from 'three';

interface Reactive3DQrProps {
  value: string;
  channel: 'whatsapp' | 'email';
  syncPulse?: number;
  countdown?: number | null;
  redirectUrl?: string | null;
}

interface MossItem {
  mesh: THREE.InstancedMesh;
  index: number;
  key: string;
  x: number;
  y: number;
  z: number;
  rotZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  morphCur: number;
  morphTarget: number;
  morphVel: number;
  bloomCur: number;
  bloomVel: number;
}

interface FoliageItem {
  mesh: THREE.InstancedMesh;
  index: number;
  key: string;
  x: number;
  y: number;
  z: number;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  curX: number;
  curY: number;
  velX: number;
  velY: number;
  morphCur: number;
  morphTarget: number;
  morphVel: number;
  bloomCur: number;
  bloomVel: number;
  phase: number;
  flexibility: number;
}

function buildRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(r, hw * 0.45, hh * 0.45);
  const s = new THREE.Shape();
  s.moveTo(-hw + rad, -hh);
  s.lineTo(hw - rad, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + rad);
  s.lineTo(hw, hh - rad);
  s.quadraticCurveTo(hw, hh, hw - rad, hh);
  s.lineTo(-hw + rad, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - rad);
  s.lineTo(-hw, -hh + rad);
  s.quadraticCurveTo(-hw, -hh, -hw + rad, -hh);
  return s;
}

/** Arched 3D plane anchored at y = 0 for ferns, sprigs, succulents, and sprouts */
function buildArchedFrondGeometry(archAmount = 0.16, cup = 0.08): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, 3, 5);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const archZ = Math.sin(y * Math.PI * 0.85) * archAmount - Math.abs(x) * cup;
    pos.setZ(i, archZ);
  }
  geo.computeVertexNormals();
  return geo;
}

function createMossTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#1E3F1C';
    ctx.fillRect(0, 0, 256, 256);

    const colors = [
      '#163015',
      '#1E3F1C',
      '#2D5A27',
      '#3B7A33',
      '#4E9144',
    ];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 1800; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 1.5 + rand() * 4.5;
      ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createFernTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    ctx.strokeStyle = '#2D5A27';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(128, 246);
    ctx.quadraticCurveTo(132, 130, 128, 14);
    ctx.stroke();

    const pairs = 13;
    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1);
      const y = 228 - t * 202;
      const span = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.92 + 0.18) * 76 + 10;
      const green = i % 2 === 0 ? '#3B7A33' : '#59AB4F';
      const tipGreen = '#7CC76E';

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(128, y);
        ctx.rotate(side * (-0.36 + t * 0.12));

        const grad = ctx.createLinearGradient(0, 0, side * span, -12);
        grad.addColorStop(0, '#1E3F1C');
        grad.addColorStop(0.55, green);
        grad.addColorStop(1, tipGreen);

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(side * span * 0.45, -13, side * span, -6);
        ctx.quadraticCurveTo(side * span * 0.5, 8, 0, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSucculentPetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 160, 160);

    const grad = ctx.createLinearGradient(80, 150, 80, 14);
    grad.addColorStop(0, '#1E3F1C');
    grad.addColorStop(0.42, '#3B7A33');
    grad.addColorStop(0.82, '#59AB4F');
    grad.addColorStop(1, '#7CC76E');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(80, 150);
    ctx.bezierCurveTo(22, 126, 18, 44, 80, 14);
    ctx.bezierCurveTo(142, 44, 138, 126, 80, 150);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(245, 245, 240, 0.25)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(80, 144);
    ctx.lineTo(80, 28);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSprigTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 192, 192);

    ctx.strokeStyle = '#2D5A27';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(96, 182);
    ctx.quadraticCurveTo(92, 102, 98, 28);
    ctx.stroke();

    const leaves = [
      { x: 95, y: 145, ang: -0.78, s: 0.92 },
      { x: 96, y: 128, ang: 0.78, s: 0.92 },
      { x: 95, y: 96, ang: -0.62, s: 1.0 },
      { x: 97, y: 82, ang: 0.65, s: 0.95 },
      { x: 97, y: 50, ang: -0.35, s: 0.85 },
      { x: 98, y: 34, ang: 0.12, s: 0.88 },
    ];

    for (const lf of leaves) {
      ctx.save();
      ctx.translate(lf.x, lf.y);
      ctx.rotate(lf.ang);
      ctx.scale(lf.s, lf.s);
      const grad = ctx.createLinearGradient(0, 0, 0, -46);
      grad.addColorStop(0, '#2D5A27');
      grad.addColorStop(0.55, '#59AB4F');
      grad.addColorStop(1, '#7CC76E');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-19, -14, -15, -36, 0, -48);
      ctx.bezierCurveTo(15, -36, 19, -14, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCenterEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#F5F5F0';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#1E3F1C';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1E3F1C';
    ctx.font = '800 96px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('E', 128, 134);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const img = new Image();
  img.onload = () => {
    if (!ctx) return;
    ctx.fillStyle = '#F5F5F0';
    ctx.beginPath();
    ctx.arc(128, 128, 102, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(img, 54, 54, 148, 148);
    tex.needsUpdate = true;
  };
  img.src = '/brand/elldo-icon-dark.svg';

  return tex;
}

export const Reactive3DQr: React.FC<Reactive3DQrProps> = ({
  value,
  channel,
  syncPulse = 0,
  countdown = null,
  redirectUrl = null,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const mountRef = useRef<HTMLDivElement>(null);
  const syncWaveRef = useRef<number>(0);

  // Error Correction Level M keeps module density clean & scannable with the center emblem
  const qrData = useMemo(() => {
    const qr = QRCode.create(value || 'HTTPS://LDOI-WEB.VERCEL.APP/Q/W8F2', {
      errorCorrectionLevel: 'M',
    });
    return { size: qr.modules.size, data: qr.modules.data };
  }, [value]);

  const rebuildModulesRef = useRef<((size: number, data: Uint8Array) => void) | null>(
    null
  );

  useEffect(() => {
    rebuildModulesRef.current?.(qrData.size, qrData.data);
  }, [qrData]);

  useEffect(() => {
    if (syncPulse > 0) {
      syncWaveRef.current = 1.0;
    }
  }, [syncPulse]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 360;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    camera.position.set(0, 0.02, 5.45);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Soft ambient occlusion + natural directional lighting casting realistic drop shadows
    scene.add(new THREE.AmbientLight('#F5F5F0', 1.15));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#59AB4F', 0.62));

    const keyLight = new THREE.DirectionalLight('#FFFDF5', 1.55);
    keyLight.position.set(2.4, 3.1, 4.4);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 12.0;
    keyLight.shadow.camera.left = -1.65;
    keyLight.shadow.camera.right = 1.65;
    keyLight.shadow.camera.top = 1.65;
    keyLight.shadow.camera.bottom = -1.65;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.016;
    keyLight.shadow.radius = 2.4;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#7CC76E', 0.45);
    fillLight.position.set(-3.0, -2.0, 3.0);
    scene.add(fillLight);

    // Stationary left-tilted matte ceramic/stone tile
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.035, -0.14, 0.025);
    scene.add(rootGroup);

    const plaqueGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.50, 2.50, 0.22),
      {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.028,
        bevelSize: 0.028,
        bevelSegments: 3,
      }
    );
    plaqueGeo.center();
    const plaqueMat = new THREE.MeshStandardMaterial({
      color: '#F5F5F0',
      roughness: 0.90,
      metalness: 0.01,
    });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.z = -0.075;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    // Center Elldo Tech Emblem + Tight Circular Moss Ring
    const mossTex = createMossTexture();
    const emblemTex = createCenterEmblemTexture();
    const emblemGeo = new THREE.CylinderGeometry(0.145, 0.155, 0.055, 36);
    emblemGeo.rotateX(Math.PI / 2);
    const emblemMat = new THREE.MeshStandardMaterial({
      map: emblemTex,
      roughness: 0.58,
      metalness: 0.03,
    });
    const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat);
    emblemMesh.position.z = 0.04;
    emblemMesh.castShadow = true;
    emblemMesh.receiveShadow = true;
    rootGroup.add(emblemMesh);

    const mossRingGeo = new THREE.TorusGeometry(0.165, 0.024, 12, 40);
    const mossRingMat = new THREE.MeshStandardMaterial({
      map: mossTex,
      color: '#2D5A27',
      roughness: 0.92,
      metalness: 0.0,
    });
    const mossRingMesh = new THREE.Mesh(mossRingGeo, mossRingMat);
    mossRingMesh.position.z = 0.035;
    mossRingMesh.castShadow = true;
    mossRingMesh.receiveShadow = true;
    rootGroup.add(mossRingMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    const fernTex = createFernTexture();
    const succulentTex = createSucculentPetalTexture();
    const sprigTex = createSprigTexture();

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const mossDarkMat = new THREE.MeshStandardMaterial({
      map: mossTex,
      color: '#B8D4B2',
      roughness: 0.94,
      metalness: 0.0,
    });
    const mossMidMat = new THREE.MeshStandardMaterial({
      map: mossTex,
      color: '#D5E8CE',
      roughness: 0.92,
      metalness: 0.0,
    });

    const fernGeo = buildArchedFrondGeometry(0.18, 0.06);
    const fernMat = new THREE.MeshStandardMaterial({
      map: fernTex,
      alphaTest: 0.35,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    });

    const succulentGeo = buildArchedFrondGeometry(0.14, 0.10);
    const succulentMat = new THREE.MeshStandardMaterial({
      map: succulentTex,
      alphaTest: 0.35,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.58,
      metalness: 0.03,
    });

    const sprigGeo = buildArchedFrondGeometry(0.12, 0.06);
    const sprigMat = new THREE.MeshStandardMaterial({
      map: sprigTex,
      alphaTest: 0.35,
      transparent: false,
      side: THREE.DoubleSide,
      roughness: 0.72,
      metalness: 0.02,
    });

    let activeMeshes: THREE.Object3D[] = [];
    let mossItems: MossItem[] = [];
    let foliageItems: FoliageItem[] = [];
    let prevActiveKeys = new Set<string>();
    let prevSize = 0;

    const rebuildModules = (size: number, data: Uint8Array) => {
      // Capture previous morph scales so unchanged modules stay at 1 and new ones sprout from 0
      const prevMorphMap = new Map<string, number>();
      if (prevSize === size) {
        for (const m of mossItems) {
          if (m.morphTarget > 0) prevMorphMap.set(m.key, m.morphCur);
        }
      }

      for (const obj of activeMeshes) {
        qrGroup.remove(obj);
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
      activeMeshes = [];
      mossItems = [];
      foliageItems = [];

      const area = 2.04;
      const cell = area / size;
      const offset = -area / 2 + cell / 2;
      const centerClearRadius = size * 0.105;

      interface PendingMoss {
        tier: 'dark' | 'mid';
        key: string;
        x: number;
        y: number;
        z: number;
        rotZ: number;
        sx: number;
        sy: number;
        sz: number;
        startMorph: number;
      }

      interface PendingFoliage {
        kind: 'fern' | 'succulent' | 'sprig';
        key: string;
        x: number;
        y: number;
        z: number;
        rotX: number;
        rotY: number;
        rotZ: number;
        sx: number;
        sy: number;
        sz: number;
        phase: number;
        flex: number;
        startMorph: number;
      }

      const pendingMoss: PendingMoss[] = [];
      const pendingFoliage: PendingFoliage[] = [];
      const nextActiveKeys = new Set<string>();
      const isInitialRender = prevSize === 0;

      const isFinder = (r: number, c: number) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= size - 7) ||
        (r >= size - 7 && c < 7);

      const isFinderInner = (r: number, c: number) =>
        (r >= 2 && r <= 4 && c >= 2 && c <= 4) ||
        (r >= 2 && r <= 4 && c >= size - 5 && c <= size - 3) ||
        (r >= size - 5 && r <= size - 3 && c >= 2 && c <= 4);

      const isFinderOuterCorner = (r: number, c: number) =>
        (r === 0 && c === 0) ||
        (r === 0 && c === size - 1) ||
        (r === size - 1 && c === 0);

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!data[r * size + c]) continue;

          const dr = r - (size - 1) / 2;
          const dc = c - (size - 1) / 2;
          if (Math.hypot(dr, dc) < centerClearRadius) continue;

          const key = `${r},${c}`;
          nextActiveKeys.add(key);

          // Newly toggled-on modules sprout from 0 -> 1; existing ones keep their scale
          const startMorph = isInitialRender
            ? 1
            : prevMorphMap.get(key) ?? (prevActiveKeys.has(key) ? 1 : 0.001);

          const x = offset + c * cell;
          const y = -(offset + r * cell);
          const hash = ((r * 73856093) ^ (c * 19349663)) >>> 0;

          // Dense dark-green moss base blocks; finder patterns form neatly trimmed boxwood hedges
          const isHedge = isFinder(r, c);
          const padH = isHedge
            ? 0.056 + (hash % 3) * 0.003
            : 0.044 + (hash % 5) * 0.005;
          const padW = isHedge ? cell * 0.96 : cell * 0.92;

          pendingMoss.push({
            tier: isFinderInner(r, c) || hash % 3 === 0 ? 'mid' : 'dark',
            key,
            x,
            y,
            z: padH / 2,
            rotZ: isHedge ? 0 : ((hash % 4) * Math.PI) / 2,
            sx: padW,
            sy: padW,
            sz: padH,
            startMorph,
          });

          const topZ = padH * 0.92;
          const baseAngle = ((hash % 360) * Math.PI) / 180;

          const addRosette = (scaleMul: number, petalCount: number) => {
            const outerS = cell * scaleMul;
            for (let p = 0; p < petalCount; p++) {
              const theta = baseAngle + (p * Math.PI * 2) / petalCount;
              pendingFoliage.push({
                kind: 'succulent',
                key,
                x: x + Math.cos(theta) * cell * 0.11,
                y: y + Math.sin(theta) * cell * 0.11,
                z: topZ,
                rotX: Math.PI / 2 - (0.34 + (p % 2) * 0.14),
                rotY: 0,
                rotZ: theta - Math.PI / 2,
                sx: outerS,
                sy: outerS,
                sz: outerS,
                phase: ((hash + p * 7) % 100) * 0.06,
                flex: 0.8,
                startMorph,
              });
            }
            const innerS = outerS * 0.65;
            for (let p = 0; p < 4; p++) {
              const theta = baseAngle + 0.4 + (p * Math.PI * 2) / 4;
              pendingFoliage.push({
                kind: 'succulent',
                key,
                x: x + Math.cos(theta) * cell * 0.05,
                y: y + Math.sin(theta) * cell * 0.05,
                z: topZ + 0.01,
                rotX: Math.PI / 2 - 0.76,
                rotY: 0,
                rotZ: theta - Math.PI / 2,
                sx: innerS,
                sy: innerS,
                sz: innerS,
                phase: ((hash + p * 13) % 100) * 0.06,
                flex: 0.95,
                startMorph,
              });
            }
          };

          if (isHedge) {
            if (isFinderOuterCorner(r, c)) {
              const outAngle =
                r === 0 && c === 0
                  ? Math.PI * 0.75
                  : r === 0
                    ? Math.PI * 0.25
                    : -Math.PI * 0.75;
              for (let f = -1; f <= 1; f++) {
                const fernS = cell * (2.15 + Math.abs(f) * 0.3);
                pendingFoliage.push({
                  kind: 'fern',
                  key,
                  x,
                  y,
                  z: topZ,
                  rotX: Math.PI / 2 - 0.46,
                  rotY: 0,
                  rotZ: outAngle + f * 0.36 - Math.PI / 2,
                  sx: fernS,
                  sy: fernS * 1.15,
                  sz: fernS,
                  phase: ((hash + f * 9) % 100) * 0.06,
                  flex: 1.3,
                  startMorph,
                });
              }
            } else if (isFinderInner(r, c) && (r + c) % 2 === 0) {
              addRosette(1.18, 6);
            } else if (hash % 4 === 0) {
              const sprigS = cell * 1.5;
              pendingFoliage.push({
                kind: 'sprig',
                key,
                x,
                y,
                z: topZ,
                rotX: Math.PI / 2 - 0.5,
                rotY: 0,
                rotZ: baseAngle,
                sx: sprigS,
                sy: sprigS,
                sz: sprigS,
                phase: (hash % 100) * 0.06,
                flex: 1.0,
                startMorph,
              });
            }
          } else {
            const species = hash % 12;
            if (species < 3) {
              addRosette(1.15 + (hash % 3) * 0.12, 6);
            } else if (species === 3 || species === 4) {
              const fernS = cell * (1.7 + (hash % 3) * 0.2);
              pendingFoliage.push({
                kind: 'fern',
                key,
                x,
                y,
                z: topZ,
                rotX: Math.PI / 2 - 0.48,
                rotY: 0,
                rotZ: baseAngle,
                sx: fernS,
                sy: fernS * 1.12,
                sz: fernS,
                phase: (hash % 100) * 0.06,
                flex: 1.25,
                startMorph,
              });
            } else if (species < 9) {
              const sprigS = cell * (1.42 + (hash % 3) * 0.2);
              pendingFoliage.push({
                kind: 'sprig',
                key,
                x,
                y,
                z: topZ,
                rotX: Math.PI / 2 - 0.52,
                rotY: 0,
                rotZ: baseAngle,
                sx: sprigS,
                sy: sprigS,
                sz: sprigS,
                phase: (hash % 100) * 0.06,
                flex: 1.1,
                startMorph,
              });
            }
          }
        }
      }

      prevActiveKeys = nextActiveKeys;
      prevSize = size;

      const dummy = new THREE.Object3D();

      const addMossInstanced = (
        tier: PendingMoss['tier'],
        mat: THREE.Material
      ) => {
        const items = pendingMoss.filter((m) => m.tier === tier);
        if (items.length === 0) return;

        const im = new THREE.InstancedMesh(boxGeo, mat, items.length);
        im.castShadow = true;
        im.receiveShadow = true;

        items.forEach((item, idx) => {
          dummy.position.set(item.x, item.y, item.z * item.startMorph);
          dummy.rotation.set(0, 0, item.rotZ);
          dummy.scale.set(
            item.sx * item.startMorph,
            item.sy * item.startMorph,
            item.sz * item.startMorph
          );
          dummy.updateMatrix();
          im.setMatrixAt(idx, dummy.matrix);

          mossItems.push({
            mesh: im,
            index: idx,
            key: item.key,
            x: item.x,
            y: item.y,
            z: item.z,
            rotZ: item.rotZ,
            scaleX: item.sx,
            scaleY: item.sy,
            scaleZ: item.sz,
            morphCur: item.startMorph,
            morphTarget: 1,
            morphVel: 0,
            bloomCur: 1.24,
            bloomVel: 0,
          });
        });

        im.instanceMatrix.needsUpdate = true;
        qrGroup.add(im);
        activeMeshes.push(im);
      };

      addMossInstanced('dark', mossDarkMat);
      addMossInstanced('mid', mossMidMat);

      const createFoliageInstanced = (
        kind: PendingFoliage['kind'],
        geo: THREE.BufferGeometry,
        mat: THREE.Material
      ) => {
        const items = pendingFoliage.filter((p) => p.kind === kind);
        if (items.length === 0) return;

        const im = new THREE.InstancedMesh(geo, mat, items.length);
        im.castShadow = true;
        im.receiveShadow = true;

        items.forEach((item, idx) => {
          dummy.position.set(item.x, item.y, item.z * item.startMorph);
          dummy.rotation.set(item.rotX, item.rotY, item.rotZ, 'ZXY');
          dummy.scale.set(
            item.sx * item.startMorph,
            item.sy * item.startMorph,
            item.sz * item.startMorph
          );
          dummy.updateMatrix();
          im.setMatrixAt(idx, dummy.matrix);

          foliageItems.push({
            mesh: im,
            index: idx,
            key: item.key,
            x: item.x,
            y: item.y,
            z: item.z,
            baseRotX: item.rotX,
            baseRotY: item.rotY,
            baseRotZ: item.rotZ,
            scaleX: item.sx,
            scaleY: item.sy,
            scaleZ: item.sz,
            curX: 0,
            curY: 0,
            velX: 0,
            velY: 0,
            morphCur: item.startMorph,
            morphTarget: 1,
            morphVel: 0,
            bloomCur: 1.24,
            bloomVel: 0,
            phase: item.phase,
            flexibility: item.flex,
          });
        });

        im.instanceMatrix.needsUpdate = true;
        qrGroup.add(im);
        activeMeshes.push(im);
      };

      createFoliageInstanced('fern', fernGeo, fernMat);
      createFoliageInstanced('succulent', succulentGeo, succulentMat);
      createFoliageInstanced('sprig', sprigGeo, sprigMat);
    };

    rebuildModulesRef.current = rebuildModules;
    rebuildModules(qrData.size, qrData.data);

    // Raycast pointer onto the stationary ceramic tile plane
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(99, 99);
    const hitPoint = new THREE.Vector3();
    const localHit = new THREE.Vector3();
    const plaquePlane = new THREE.Plane();
    const planeNormal = new THREE.Vector3();
    const planePoint = new THREE.Vector3();
    let pointerInside = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerInside = true;
    };

    const onPointerLeave = () => {
      pointerInside = false;
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove, {
      passive: true,
    });
    renderer.domElement.addEventListener('pointerleave', onPointerLeave, {
      passive: true,
    });

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animDummy = new THREE.Object3D();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      let mouseX = 999;
      let mouseY = 999;
      if (pointerInside && !prefersReducedMotion) {
        rootGroup.updateMatrixWorld();
        planeNormal.set(0, 0, 1).transformDirection(rootGroup.matrixWorld);
        planePoint.set(0, 0, 0.04).applyMatrix4(rootGroup.matrixWorld);
        plaquePlane.setFromNormalAndCoplanarPoint(planeNormal, planePoint);

        raycaster.setFromCamera(pointerNdc, camera);
        if (raycaster.ray.intersectPlane(plaquePlane, hitPoint)) {
          localHit.copy(hitPoint);
          rootGroup.worldToLocal(localHit);
          mouseX = localHit.x;
          mouseY = localHit.y;
        }
      }

      if (syncWaveRef.current > 0.001 && !prefersReducedMotion) {
        syncWaveRef.current = Math.max(0, syncWaveRef.current - dt * 1.4);
      } else {
        syncWaveRef.current = 0;
      }

      const brushRadius = 0.44;
      const rotStiffness = 125;
      const rotDamping = 9.5;
      const morphStiffness = 150;
      const morphDamping = 14;
      const touchedMeshes = new Set<THREE.InstancedMesh>();

      // Animate moss base blocks (Live Typing Morph + subtle cursor bloom)
      for (let i = 0; i < mossItems.length; i++) {
        const m = mossItems[i];
        let bloomTarget = 1;
        if (!prefersReducedMotion && pointerInside) {
          const dist = Math.hypot(m.x - mouseX, m.y - mouseY);
          if (dist < brushRadius) {
            const falloff = Math.pow(1 - dist / brushRadius, 1.5);
            bloomTarget = 1 + falloff * 0.14;
          }
        }

        const mAccel = (m.morphTarget - m.morphCur) * morphStiffness;
        m.morphVel = (m.morphVel + mAccel * dt) * Math.exp(-morphDamping * dt);
        m.morphCur = Math.max(0.001, m.morphCur + m.morphVel * dt);

        const bAccel = (bloomTarget - m.bloomCur) * morphStiffness;
        m.bloomVel = (m.bloomVel + bAccel * dt) * Math.exp(-morphDamping * dt);
        m.bloomCur += m.bloomVel * dt;

        const s = m.morphCur;
        const bz = m.bloomCur;
        animDummy.position.set(m.x, m.y, m.z * s * bz);
        animDummy.rotation.set(0, 0, m.rotZ);
        animDummy.scale.set(m.scaleX * s, m.scaleY * s, m.scaleZ * s * bz);
        animDummy.updateMatrix();
        m.mesh.setMatrixAt(m.index, animDummy.matrix);
        touchedMeshes.add(m.mesh);
      }

      // Animate foliage (Live Typing Morph + Cursor Proximity Tilt & Bloom + Gentle Breeze)
      for (let i = 0; i < foliageItems.length; i++) {
        const item = foliageItems[i];
        let targetX = 0;
        let targetY = 0;
        let bloomTarget = 1.24;

        if (!prefersReducedMotion) {
          targetX +=
            Math.sin(elapsed * 1.5 + item.phase) * 0.038 * item.flexibility;
          targetY +=
            Math.cos(elapsed * 1.15 + item.phase) * 0.028 * item.flexibility;

          if (syncWaveRef.current > 0) {
            const wavePos = 1.0 - (1 - syncWaveRef.current) * 2.0;
            const band = Math.max(0, 1 - Math.abs(item.y - wavePos) * 3.2);
            targetX += band * 0.22 * item.flexibility;
            bloomTarget = Math.max(bloomTarget, 1.24 + band * 0.14);
          }

          const dx = item.x - mouseX;
          const dy = item.y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < brushRadius && dist > 0.0001) {
            const falloff = Math.pow(1 - dist / brushRadius, 1.6);
            const push = falloff * 0.80 * item.flexibility;
            targetX += (dy / dist) * push;
            targetY += (-dx / dist) * push;
            bloomTarget = 1.24 + falloff * 0.16;
          }
        }

        const ax = (targetX - item.curX) * rotStiffness;
        const ay = (targetY - item.curY) * rotStiffness;
        item.velX = (item.velX + ax * dt) * Math.exp(-rotDamping * dt);
        item.velY = (item.velY + ay * dt) * Math.exp(-rotDamping * dt);
        item.curX += item.velX * dt;
        item.curY += item.velY * dt;

        const mAccel = (item.morphTarget - item.morphCur) * morphStiffness;
        item.morphVel = (item.morphVel + mAccel * dt) * Math.exp(-morphDamping * dt);
        item.morphCur = Math.max(0.001, item.morphCur + item.morphVel * dt);

        const bAccel = (bloomTarget - item.bloomCur) * morphStiffness;
        item.bloomVel = (item.bloomVel + bAccel * dt) * Math.exp(-morphDamping * dt);
        item.bloomCur += item.bloomVel * dt;

        const totalScale = item.morphCur * item.bloomCur;
        animDummy.position.set(item.x, item.y, item.z * item.morphCur);
        animDummy.rotation.set(
          item.baseRotX + item.curX,
          item.baseRotY + item.curY,
          item.baseRotZ,
          'ZXY'
        );
        animDummy.scale.set(
          item.scaleX * totalScale,
          item.scaleY * totalScale,
          item.scaleZ * totalScale
        );
        animDummy.updateMatrix();
        item.mesh.setMatrixAt(item.index, animDummy.matrix);
        touchedMeshes.add(item.mesh);
      }

      touchedMeshes.forEach((m) => {
        m.instanceMatrix.needsUpdate = true;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      for (const obj of activeMeshes) {
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
      plaqueGeo.dispose();
      plaqueMat.dispose();
      emblemGeo.dispose();
      emblemMat.dispose();
      emblemTex.dispose();
      mossRingGeo.dispose();
      mossRingMat.dispose();
      boxGeo.dispose();
      mossDarkMat.dispose();
      mossMidMat.dispose();
      mossTex.dispose();
      fernGeo.dispose();
      fernMat.dispose();
      fernTex.dispose();
      succulentGeo.dispose();
      succulentMat.dispose();
      succulentTex.dispose();
      sprigGeo.dispose();
      sprigMat.dispose();
      sprigTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Scene mounts once; live QR updates flow via rebuildModulesRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  const serviceLabel = channel === 'whatsapp' ? 'WhatsApp' : 'Email';

  return (
    <div className="relative w-full max-w-[380px] mx-auto select-none flex flex-col items-center">
      {/* Stationary Left-Tilted 3D Botanical QR Tile */}
      <div
        ref={mountRef}
        className="w-full h-[310px] sm:h-[360px]"
        aria-label={`Interactive 3D botanical QR code for ${serviceLabel} enquiry`}
      />

      {/* Live Caption & Direct Action */}
      <div className="text-center space-y-1.5 px-4 -mt-3">
        {countdown !== null && countdown > 0 ? (
          <>
            <p className="text-xs sm:text-sm font-semibold text-[#1E261D]">
              Redirecting to {serviceLabel} in{' '}
              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-[#243023] text-[#E5E8CE] font-bold tabular-nums">
                {countdown}s
              </span>
            </p>
            <p className="text-xs text-[#3F4A3D]">
              If you are not redirected yet, scan this QR.
            </p>
          </>
        ) : (
          <p className="text-xs sm:text-sm font-medium text-[#3F4A3D]">
            Scan to pre-fill{' '}
            <span className="font-semibold text-[#1E261D]">{serviceLabel}</span>{' '}
            with your live details
            {redirectUrl && (
              <>
                {' · '}
                <a
                  href={redirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#1E261D] underline underline-offset-4 hover:text-[#5F7A5C] transition-colors"
                >
                  open directly →
                </a>
              </>
            )}
          </p>
        )}
      </div>
    </div>
  );
};
