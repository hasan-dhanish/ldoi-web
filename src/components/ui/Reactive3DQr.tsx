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

interface FoliageItem {
  mesh: THREE.InstancedMesh;
  index: number;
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

/** Arched 3D plane anchored at y = 0 for ferns, sprigs, and succulent petals */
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

/** Organic rounded moss puff mound (flattened hemisphere) */
function buildMossMoundGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.5, 10, 7, 0, Math.PI * 2, 0, Math.PI * 0.55);
  geo.rotateX(Math.PI / 2); // dome faces +Z
  return geo;
}

function createMossTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#233A1D';
    ctx.fillRect(0, 0, 256, 256);

    const colors = [
      '#172813',
      '#22381B',
      '#2E4C24',
      '#3C612E',
      '#4C753B',
      '#5E8A48',
    ];
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 1800; i++) {
      const x = rand() * 256;
      const y = rand() * 256;
      const r = 1.5 + rand() * 5.0;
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

    ctx.strokeStyle = '#335428';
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
      const green = i % 2 === 0 ? '#4B7B3A' : '#5E9149';
      const tipGreen = '#7EB261';

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(128, y);
        ctx.rotate(side * (-0.36 + t * 0.12));

        const grad = ctx.createLinearGradient(0, 0, side * span, -12);
        grad.addColorStop(0, '#315226');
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
    grad.addColorStop(0, '#2F5228');
    grad.addColorStop(0.45, '#558245');
    grad.addColorStop(0.85, '#82AC68');
    grad.addColorStop(1, '#A9CB8E');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(80, 150);
    ctx.bezierCurveTo(22, 126, 18, 44, 80, 14);
    ctx.bezierCurveTo(142, 44, 138, 126, 80, 150);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(229, 232, 206, 0.25)';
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

    ctx.strokeStyle = '#335427';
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
      grad.addColorStop(0, '#38602D');
      grad.addColorStop(1, '#7CA95E');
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
    ctx.fillStyle = '#F2F3E8';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2B4423';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#6A8F58';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(128, 128, 98, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#1E261D';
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
    ctx.fillStyle = '#F2F3E8';
    ctx.beginPath();
    ctx.arc(128, 128, 92, 0, Math.PI * 2);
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

  // Version 2-M (25x25) with 15% error correction so the small center emblem scans reliably
  const qrData = useMemo(() => {
    const qr = QRCode.create(value || 'HTTPS://LDOI-WEB.VERCEL.APP', {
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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    camera.position.set(0, 0.02, 5.25);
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
    renderer.toneMappingExposure = 1.06;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Bright studio botanical lighting with soft realistic shadows
    scene.add(new THREE.AmbientLight('#F6F8EC', 1.2));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#789575', 0.72));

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

    const fillLight = new THREE.DirectionalLight('#93AF90', 0.65);
    fillLight.position.set(-3.0, -2.0, 3.0);
    scene.add(fillLight);

    // Stationary 3D botanical plaque tilted slightly to the left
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
      color: '#F2F3E8',
      roughness: 0.88,
      metalness: 0.01,
    });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.z = -0.075;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    // Center Elldo Medallion (matches reference aesthetic, within 15% Level-M ECC)
    const emblemTex = createCenterEmblemTexture();
    const emblemGeo = new THREE.CylinderGeometry(0.155, 0.165, 0.06, 36);
    emblemGeo.rotateX(Math.PI / 2);
    const emblemMat = new THREE.MeshStandardMaterial({
      map: emblemTex,
      roughness: 0.55,
      metalness: 0.04,
    });
    const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat);
    emblemMesh.position.z = 0.045;
    emblemMesh.castShadow = true;
    emblemMesh.receiveShadow = true;
    rootGroup.add(emblemMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    const mossTex = createMossTexture();
    const fernTex = createFernTexture();
    const succulentTex = createSucculentPetalTexture();
    const sprigTex = createSprigTexture();

    const mossMoundGeo = buildMossMoundGeometry();
    const mossDarkMat = new THREE.MeshStandardMaterial({
      map: mossTex,
      color: '#9CB891',
      roughness: 0.94,
      metalness: 0.0,
    });
    const mossMidMat = new THREE.MeshStandardMaterial({
      map: mossTex,
      color: '#BDD4B0',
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
    let foliageItems: FoliageItem[] = [];

    const rebuildModules = (size: number, data: Uint8Array) => {
      for (const obj of activeMeshes) {
        qrGroup.remove(obj);
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
      activeMeshes = [];
      foliageItems = [];

      const area = 2.04;
      const cell = area / size;
      const offset = -area / 2 + cell / 2;
      const centerClearRadius = size * 0.105;

      const mossDarkMatrices: THREE.Matrix4[] = [];
      const mossMidMatrices: THREE.Matrix4[] = [];

      interface PendingFoliage {
        kind: 'fern' | 'succulent' | 'sprig';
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
      }

      const pending: PendingFoliage[] = [];
      const dummy = new THREE.Object3D();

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

          const x = offset + c * cell;
          const y = -(offset + r * cell);
          const hash = ((r * 73856093) ^ (c * 19349663)) >>> 0;

          // Organic overlapping moss tufts (NO boxy square blocks!)
          const moundW = cell * 1.18;
          const moundH = isFinder(r, c)
            ? 0.065 + (hash % 4) * 0.008
            : 0.052 + (hash % 5) * 0.008;

          dummy.position.set(x, y, 0.008);
          dummy.rotation.set(0, 0, ((hash % 8) * Math.PI) / 4);
          dummy.scale.set(moundW, moundW, moundH * 2.0);
          dummy.updateMatrix();

          if (isFinderInner(r, c) || hash % 3 === 0) {
            mossMidMatrices.push(dummy.matrix.clone());
          } else {
            mossDarkMatrices.push(dummy.matrix.clone());
          }

          // Secondary smaller moss puff offset slightly for organic mossy bed texture
          const puffAng = ((hash % 360) * Math.PI) / 180;
          dummy.position.set(
            x + Math.cos(puffAng) * cell * 0.16,
            y + Math.sin(puffAng) * cell * 0.16,
            0.012
          );
          dummy.scale.set(cell * 0.85, cell * 0.85, moundH * 2.3);
          dummy.updateMatrix();
          mossMidMatrices.push(dummy.matrix.clone());

          const topZ = 0.015 + moundH * 0.65;
          const baseAngle = ((hash % 360) * Math.PI) / 180;

          const addRosette = (scaleMul: number, petalCount: number) => {
            const outerS = cell * scaleMul;
            for (let p = 0; p < petalCount; p++) {
              const theta = baseAngle + (p * Math.PI * 2) / petalCount;
              pending.push({
                kind: 'succulent',
                x: x + Math.cos(theta) * cell * 0.12,
                y: y + Math.sin(theta) * cell * 0.12,
                z: topZ,
                rotX: Math.PI / 2 - (0.34 + (p % 2) * 0.14),
                rotY: 0,
                rotZ: theta - Math.PI / 2,
                sx: outerS,
                sy: outerS,
                sz: outerS,
                phase: ((hash + p * 7) % 100) * 0.06,
                flex: 0.78,
              });
            }
            const innerS = outerS * 0.66;
            for (let p = 0; p < 4; p++) {
              const theta = baseAngle + 0.4 + (p * Math.PI * 2) / 4;
              pending.push({
                kind: 'succulent',
                x: x + Math.cos(theta) * cell * 0.05,
                y: y + Math.sin(theta) * cell * 0.05,
                z: topZ + 0.012,
                rotX: Math.PI / 2 - 0.75,
                rotY: 0,
                rotZ: theta - Math.PI / 2,
                sx: innerS,
                sy: innerS,
                sz: innerS,
                phase: ((hash + p * 13) % 100) * 0.06,
                flex: 0.9,
              });
            }
          };

          if (isFinder(r, c)) {
            if (isFinderOuterCorner(r, c)) {
              // Feathery fern fronds fanning outward from the 3 outer finder corners
              const outAngle =
                r === 0 && c === 0
                  ? Math.PI * 0.75
                  : r === 0
                    ? Math.PI * 0.25
                    : -Math.PI * 0.75;
              for (let f = -1; f <= 1; f++) {
                const fernS = cell * (2.2 + Math.abs(f) * 0.35);
                pending.push({
                  kind: 'fern',
                  x,
                  y,
                  z: topZ,
                  rotX: Math.PI / 2 - 0.45,
                  rotY: 0,
                  rotZ: outAngle + f * 0.38 - Math.PI / 2,
                  sx: fernS,
                  sy: fernS * 1.15,
                  sz: fernS,
                  phase: ((hash + f * 9) % 100) * 0.06,
                  flex: 1.3,
                });
              }
            } else if (isFinderInner(r, c) && (r + c) % 2 === 0) {
              addRosette(1.22, 7);
            } else if (hash % 5 === 0) {
              const sprigS = cell * 1.55;
              pending.push({
                kind: 'sprig',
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
              });
            }
          } else {
            // Varied botanical species across data modules (never repetitive!)
            const species = hash % 12;
            if (species < 3) {
              addRosette(1.18 + (hash % 3) * 0.12, 7);
            } else if (species === 3 || species === 4) {
              const fernS = cell * (1.75 + (hash % 3) * 0.22);
              pending.push({
                kind: 'fern',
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
              });
            } else if (species < 8) {
              const sprigS = cell * (1.45 + (hash % 3) * 0.2);
              pending.push({
                kind: 'sprig',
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
              });
            }
            // Remaining modules stay as rich velvety moss cushions for natural contrast!
          }
        }
      }

      const addMossInstanced = (mat: THREE.Material, mats: THREE.Matrix4[]) => {
        if (mats.length === 0) return;
        const im = new THREE.InstancedMesh(mossMoundGeo, mat, mats.length);
        im.castShadow = true;
        im.receiveShadow = true;
        mats.forEach((m, i) => im.setMatrixAt(i, m));
        im.instanceMatrix.needsUpdate = true;
        qrGroup.add(im);
        activeMeshes.push(im);
      };

      addMossInstanced(mossDarkMat, mossDarkMatrices);
      addMossInstanced(mossMidMat, mossMidMatrices);

      const createFoliageInstanced = (
        kind: PendingFoliage['kind'],
        geo: THREE.BufferGeometry,
        mat: THREE.Material
      ) => {
        const items = pending.filter((p) => p.kind === kind);
        if (items.length === 0) return;
        const im = new THREE.InstancedMesh(geo, mat, items.length);
        im.castShadow = true;
        im.receiveShadow = true;

        items.forEach((item, idx) => {
          dummy.position.set(item.x, item.y, item.z);
          dummy.rotation.set(item.rotX, item.rotY, item.rotZ, 'ZXY');
          dummy.scale.set(item.sx, item.sy, item.sz);
          dummy.updateMatrix();
          im.setMatrixAt(idx, dummy.matrix);

          foliageItems.push({
            mesh: im,
            index: idx,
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

    // Raycast pointer onto the stationary plaque plane so ONLY the plants react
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
      const stiffness = 120;
      const damping = 9.5;
      const touchedMeshes = new Set<THREE.InstancedMesh>();

      for (let i = 0; i < foliageItems.length; i++) {
        const item = foliageItems[i];
        let targetX = 0;
        let targetY = 0;

        if (!prefersReducedMotion) {
          targetX +=
            Math.sin(elapsed * 1.5 + item.phase) * 0.038 * item.flexibility;
          targetY +=
            Math.cos(elapsed * 1.15 + item.phase) * 0.028 * item.flexibility;

          if (syncWaveRef.current > 0) {
            const wavePos = 1.0 - (1 - syncWaveRef.current) * 2.0;
            const band = Math.max(0, 1 - Math.abs(item.y - wavePos) * 3.2);
            targetX += band * 0.22 * item.flexibility;
          }

          const dx = item.x - mouseX;
          const dy = item.y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < brushRadius && dist > 0.0001) {
            const falloff = Math.pow(1 - dist / brushRadius, 1.65);
            const push = falloff * 0.78 * item.flexibility;
            targetX += (dy / dist) * push;
            targetY += (-dx / dist) * push;
          }
        }

        const ax = (targetX - item.curX) * stiffness;
        const ay = (targetY - item.curY) * stiffness;
        item.velX = (item.velX + ax * dt) * Math.exp(-damping * dt);
        item.velY = (item.velY + ay * dt) * Math.exp(-damping * dt);
        item.curX += item.velX * dt;
        item.curY += item.velY * dt;

        animDummy.position.set(item.x, item.y, item.z);
        animDummy.rotation.set(
          item.baseRotX + item.curX,
          item.baseRotY + item.curY,
          item.baseRotZ,
          'ZXY'
        );
        animDummy.scale.set(item.scaleX, item.scaleY, item.scaleZ);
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
      mossMoundGeo.dispose();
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
    <div className="relative w-full max-w-[520px] mx-auto select-none flex flex-col items-center">
      {/* Stationary Left-Tilted 3D Botanical QR Plaque with Reactive Moss, Succulents & Ferns */}
      <div
        ref={mountRef}
        className="w-full h-[400px] sm:h-[470px] lg:h-[500px]"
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
            Scan to open{' '}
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
