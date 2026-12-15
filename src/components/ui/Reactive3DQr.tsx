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

interface PlantItem {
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

/** Full, cupped 3D botanical leaf/floret petal anchored at base (y = 0) */
function buildLushLeafGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, 3, 4);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -0.5 .. 0.5
    const y = pos.getY(i); // 0 .. 1
    // Full rounded leaf/petal silhouette that tapers smoothly at base & tip
    const widthScale = Math.sin(Math.pow(y, 0.58) * Math.PI * 0.90 + 0.16) * 1.18;
    pos.setX(i, x * widthScale);
    const cupZ = Math.sin(y * Math.PI * 0.85) * 0.24 - Math.abs(x) * 0.16;
    pos.setZ(i, cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Procedural botanical texture in Elldo Tech's deep forest & sage palette */
function createBotanicalLeafTexture(
  variant: 'deep' | 'sage' | 'highlight'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);

    const grad = ctx.createLinearGradient(64, 124, 64, 6);
    if (variant === 'deep') {
      grad.addColorStop(0, '#0C170B');
      grad.addColorStop(0.55, '#172C15');
      grad.addColorStop(1, '#264322');
    } else if (variant === 'sage') {
      grad.addColorStop(0, '#122211');
      grad.addColorStop(0.5, '#243E20');
      grad.addColorStop(0.88, '#3B5E34');
      grad.addColorStop(1, '#537A49');
    } else {
      grad.addColorStop(0, '#1A2F17');
      grad.addColorStop(0.55, '#355730');
      grad.addColorStop(0.88, '#5E8452');
      grad.addColorStop(1, '#7FA470');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(64, 124);
    ctx.bezierCurveTo(10, 96, 8, 30, 64, 6);
    ctx.bezierCurveTo(120, 30, 118, 96, 64, 124);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle =
      variant === 'deep'
        ? 'rgba(130, 165, 115, 0.20)'
        : 'rgba(229, 232, 206, 0.26)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 118);
    ctx.lineTo(64, 20);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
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

  // Alphanumeric uppercase short URL + 'L' error correction -> sparse Version 2 (25x25) QR
  const qrData = useMemo(() => {
    const qr = QRCode.create(value || 'HTTPS://LDOI-WEB.VERCEL.APP', {
      errorCorrectionLevel: 'L',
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
    camera.position.set(0, 0.02, 4.65);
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
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio botanical lighting casting rich shadows onto the cream-sage base
    scene.add(new THREE.AmbientLight('#F6F8EC', 1.06));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#789575', 0.65));

    const keyLight = new THREE.DirectionalLight('#FFFDF6', 1.65);
    keyLight.position.set(2.3, 3.0, 4.3);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 12.0;
    keyLight.shadow.camera.left = -1.65;
    keyLight.shadow.camera.right = 1.65;
    keyLight.shadow.camera.top = 1.65;
    keyLight.shadow.camera.bottom = -1.65;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.014;
    keyLight.shadow.radius = 2.0;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#93AF90', 0.50);
    fillLight.position.set(-2.8, -1.8, 2.8);
    scene.add(fillLight);

    // Stationary 3D botanical plaque tilted slightly to the left (card itself never tilts)
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.04, -0.15, 0.03);
    scene.add(rootGroup);

    const plaqueGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.46, 2.46, 0.20),
      {
        depth: 0.09,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.022,
        bevelSegments: 3,
      }
    );
    plaqueGeo.center();
    const plaqueMat = new THREE.MeshStandardMaterial({
      color: '#F2F4E4',
      roughness: 0.92,
      metalness: 0.0,
    });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.z = -0.055;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    const petalGeo = buildLushLeafGeometry();
    const deepTex = createBotanicalLeafTexture('deep');
    const sageTex = createBotanicalLeafTexture('sage');
    const highlightTex = createBotanicalLeafTexture('highlight');

    const makeLeafMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        alphaTest: 0.32,
        transparent: false,
        side: THREE.DoubleSide,
        roughness: 0.72,
        metalness: 0.02,
      });

    const deepMat = makeLeafMat(deepTex);
    const sageMat = makeLeafMat(sageTex);
    const highlightMat = makeLeafMat(highlightTex);

    let activeMeshes: THREE.Object3D[] = [];
    let plantItems: PlantItem[] = [];

    const rebuildModules = (size: number, data: Uint8Array) => {
      for (const obj of activeMeshes) {
        qrGroup.remove(obj);
        if (obj instanceof THREE.InstancedMesh) obj.dispose();
      }
      activeMeshes = [];
      plantItems = [];

      // Larger QR footprint inside the 2.46 plaque while preserving a crisp quiet zone
      const area = 2.10;
      const cell = area / size;
      const offset = -area / 2 + cell / 2;

      interface PendingLeaf {
        shade: 'deep' | 'sage' | 'highlight';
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

      const pendingLeaves: PendingLeaf[] = [];
      const dummy = new THREE.Object3D();

      const isFinder = (r: number, c: number) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= size - 7) ||
        (r >= size - 7 && c < 7);

      // 4 sub-quadrant anchors inside each cell so plants themselves fill out the square module
      const subOffsets: [number, number][] = [
        [-0.22, -0.22],
        [0.22, -0.22],
        [-0.22, 0.22],
        [0.22, 0.22],
      ];

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!data[r * size + c]) continue;

          const x = offset + c * cell;
          const y = -(offset + r * cell);
          const hash = ((r * 73856093) ^ (c * 19349663)) >>> 0;
          const baseAngle = ((hash % 360) * Math.PI) / 180;
          const flexBase = isFinder(r, c) ? 0.90 : 1.18;

          // Layer 1: 4 dense base-filling flat-ish leaf rosettes at the 4 corners of the module
          // (These form the solid square silhouette with zero box geometry!)
          for (let q = 0; q < 4; q++) {
            const [ox, oy] = subOffsets[q];
            const theta = baseAngle + q * 1.57 + ((hash >> q) % 3) * 0.25;
            const leafS = cell * 0.72;
            pendingLeaves.push({
              shade: (hash + q) % 3 === 0 ? 'sage' : 'deep',
              x: x + ox * cell,
              y: y + oy * cell,
              z: 0.004 + (q % 2) * 0.004,
              rotX: Math.PI / 2 - 0.16,
              rotY: 0,
              rotZ: theta,
              sx: leafS,
              sy: leafS * 0.95,
              sz: leafS,
              phase: ((hash + q * 17) % 100) * 0.06,
              flex: flexBase * 0.75,
            });
          }

          // Layer 2: 6 mid-tier angled rosette leaves creating lush 3D volume
          for (let p = 0; p < 6; p++) {
            const theta = baseAngle + (p * Math.PI * 2) / 6;
            const radius = cell * 0.17;
            const leafS = cell * 0.78;
            const shade: PendingLeaf['shade'] =
              p % 3 === 0 && hash % 2 === 0
                ? 'highlight'
                : (hash + p) % 2 === 0
                  ? 'deep'
                  : 'sage';

            pendingLeaves.push({
              shade,
              x: x + Math.cos(theta) * radius,
              y: y + Math.sin(theta) * radius,
              z: 0.012 + (p % 2) * 0.006,
              rotX: Math.PI / 2 - (0.42 + (p % 2) * 0.18),
              rotY: 0,
              rotZ: theta - Math.PI / 2,
              sx: leafS,
              sy: leafS * (0.95 + ((hash + p) % 3) * 0.08),
              sz: leafS,
              phase: ((hash + p * 11) % 100) * 0.06,
              flex: flexBase,
            });
          }

          // Layer 3: 3 central upright buds/shoots crowning each botanical module
          for (let b = 0; b < 3; b++) {
            const theta = baseAngle + (b * Math.PI * 2) / 3 + 0.4;
            const budS = cell * 0.60;
            pendingLeaves.push({
              shade: b === 0 ? 'highlight' : 'sage',
              x: x + Math.cos(theta) * cell * 0.06,
              y: y + Math.sin(theta) * cell * 0.06,
              z: 0.022 + b * 0.004,
              rotX: Math.PI / 2 - (0.78 + b * 0.12),
              rotY: 0,
              rotZ: theta - Math.PI / 2,
              sx: budS,
              sy: budS * 1.12,
              sz: budS,
              phase: ((hash + b * 23) % 100) * 0.06,
              flex: flexBase * 1.25,
            });
          }
        }
      }

      const addShadeInstanced = (
        shade: PendingLeaf['shade'],
        mat: THREE.Material
      ) => {
        const items = pendingLeaves.filter((l) => l.shade === shade);
        if (items.length === 0) return;

        const im = new THREE.InstancedMesh(petalGeo, mat, items.length);
        im.castShadow = true;
        im.receiveShadow = true;

        items.forEach((item, idx) => {
          dummy.position.set(item.x, item.y, item.z);
          dummy.rotation.set(item.rotX, item.rotY, item.rotZ, 'ZXY');
          dummy.scale.set(item.sx, item.sy, item.sz);
          dummy.updateMatrix();
          im.setMatrixAt(idx, dummy.matrix);

          plantItems.push({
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

      addShadeInstanced('deep', deepMat);
      addShadeInstanced('sage', sageMat);
      addShadeInstanced('highlight', highlightMat);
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
        planePoint.set(0, 0, 0.03).applyMatrix4(rootGroup.matrixWorld);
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

      const brushRadius = 0.42;
      const stiffness = 135;
      const damping = 10.5;
      const touchedMeshes = new Set<THREE.InstancedMesh>();

      for (let i = 0; i < plantItems.length; i++) {
        const item = plantItems[i];
        let targetX = 0;
        let targetY = 0;

        if (!prefersReducedMotion) {
          targetX +=
            Math.sin(elapsed * 1.6 + item.phase) * 0.045 * item.flexibility;
          targetY +=
            Math.cos(elapsed * 1.2 + item.phase) * 0.035 * item.flexibility;

          if (syncWaveRef.current > 0) {
            const wavePos = 1.0 - (1 - syncWaveRef.current) * 2.0;
            const band = Math.max(0, 1 - Math.abs(item.y - wavePos) * 3.2);
            targetX += band * 0.24 * item.flexibility;
          }

          const dx = item.x - mouseX;
          const dy = item.y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < brushRadius && dist > 0.0001) {
            const falloff = Math.pow(1 - dist / brushRadius, 1.55);
            const push = falloff * 0.85 * item.flexibility;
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
      petalGeo.dispose();
      deepTex.dispose();
      sageTex.dispose();
      highlightTex.dispose();
      deepMat.dispose();
      sageMat.dispose();
      highlightMat.dispose();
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
      {/* Larger Stationary Left-Tilted 3D Botanical QR with Mouse-Reactive Plants */}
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
