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

/** Sculpted 3D cupped leaf/floret petal anchored at base (y = 0) */
function buildCuppedPetalGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(1, 1, 3, 4);
  geo.translate(0, 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); // -0.5 .. 0.5
    const y = pos.getY(i); // 0 .. 1
    // Taper into an organic leaf/petal silhouette and cup inward
    const widthScale = Math.sin(Math.pow(y, 0.65) * Math.PI * 0.92 + 0.12);
    pos.setX(i, x * widthScale);
    const cupZ = Math.sin(y * Math.PI * 0.85) * 0.22 - Math.abs(x) * 0.18;
    pos.setZ(i, cupZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Procedural botanical texture in Elldo Tech's deep forest & sage palette */
function createBotanicalLeafTexture(variant: 'deep' | 'sage' | 'highlight'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);

    const grad = ctx.createLinearGradient(64, 122, 64, 8);
    if (variant === 'deep') {
      grad.addColorStop(0, '#0F1B0E');
      grad.addColorStop(0.55, '#1D331B');
      grad.addColorStop(1, '#2F4D2A');
    } else if (variant === 'sage') {
      grad.addColorStop(0, '#162615');
      grad.addColorStop(0.5, '#2B4627');
      grad.addColorStop(0.88, '#466B3F');
      grad.addColorStop(1, '#618856');
    } else {
      grad.addColorStop(0, '#1F351C');
      grad.addColorStop(0.55, '#3E6037');
      grad.addColorStop(0.88, '#6B915E');
      grad.addColorStop(1, '#8EB07D');
    }

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(64, 122);
    ctx.bezierCurveTo(16, 94, 14, 34, 64, 8);
    ctx.bezierCurveTo(114, 34, 112, 94, 64, 122);
    ctx.closePath();
    ctx.fill();

    // Subtle organic central vein
    ctx.strokeStyle =
      variant === 'deep'
        ? 'rgba(130, 165, 115, 0.22)'
        : 'rgba(229, 232, 206, 0.28)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(64, 116);
    ctx.lineTo(64, 22);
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

  // Short URL + 'L' error correction keeps the QR sparse (Version 2-3) & scannable
  const qrData = useMemo(() => {
    const qr = QRCode.create(value || 'https://ldoi-web.vercel.app', {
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

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 400;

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
    renderer.toneMappingExposure = 1.02;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio botanical lighting casting crisp shadows onto the light cream-sage card
    scene.add(new THREE.AmbientLight('#F6F8EC', 1.08));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#789575', 0.68));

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
    keyLight.shadow.normalBias = 0.015;
    keyLight.shadow.radius = 2.2;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight('#93AF90', 0.52);
    fillLight.position.set(-2.8, -1.8, 2.8);
    scene.add(fillLight);

    // Stationary 3D botanical plaque tilted slightly to the left (card does NOT tilt on hover)
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.04, -0.15, 0.03);
    scene.add(rootGroup);

    // Clean cream-sage matte base matching the Contact Us background (#E5E8CE / #F1F3E2)
    const plaqueGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.44, 2.44, 0.22),
      {
        depth: 0.10,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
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
    plaqueMesh.position.z = -0.065;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    // Materials: dark forest-moss anchor cushions + 3 shades of botanical florets
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const cushionMat = new THREE.MeshStandardMaterial({
      color: '#142113',
      roughness: 0.92,
      metalness: 0.0,
    });

    const petalGeo = buildCuppedPetalGeometry();
    const deepTex = createBotanicalLeafTexture('deep');
    const sageTex = createBotanicalLeafTexture('sage');
    const highlightTex = createBotanicalLeafTexture('highlight');

    const makeLeafMat = (tex: THREE.CanvasTexture) =>
      new THREE.MeshStandardMaterial({
        map: tex,
        alphaTest: 0.35,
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

      const area = 1.92;
      const cell = area / size;
      const offset = -area / 2 + cell / 2;

      const cushionMatrices: THREE.Matrix4[] = [];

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

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!data[r * size + c]) continue;

          const x = offset + c * cell;
          const y = -(offset + r * cell);
          const hash = ((r * 73856093) ^ (c * 19349663)) >>> 0;

          // Dark forest-moss base cushion strictly within cell bounds so light cells stay crisp
          const padH = isFinder(r, c)
            ? 0.048 + (hash % 3) * 0.004
            : 0.038 + (hash % 4) * 0.005;

          dummy.position.set(x, y, padH / 2);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(cell * 0.90, cell * 0.90, padH);
          dummy.updateMatrix();
          cushionMatrices.push(dummy.matrix.clone());

          // Tightly packed 3D rosette cluster inside each dark module (never spilling into white cells)
          const topZ = padH * 0.85;
          const baseAngle = ((hash % 360) * Math.PI) / 180;
          const petalCount = 5;
          const leafSize = cell * 0.74;

          for (let p = 0; p < petalCount; p++) {
            const theta = baseAngle + (p * Math.PI * 2) / petalCount;
            const radius = cell * 0.14;
            const shade: PendingLeaf['shade'] =
              p === 0 && hash % 3 === 0
                ? 'highlight'
                : (hash + p) % 2 === 0
                  ? 'deep'
                  : 'sage';

            pendingLeaves.push({
              shade,
              x: x + Math.cos(theta) * radius,
              y: y + Math.sin(theta) * radius,
              z: topZ,
              rotX: Math.PI / 2 - (0.42 + (p % 2) * 0.16),
              rotY: 0,
              rotZ: theta - Math.PI / 2,
              sx: leafSize,
              sy: leafSize * (0.95 + ((hash + p) % 3) * 0.08),
              sz: leafSize,
              phase: ((hash + p * 11) % 100) * 0.06,
              flex: isFinder(r, c) ? 0.85 : 1.15,
            });
          }

          // Central upright bud floret inside the rosette
          pendingLeaves.push({
            shade: hash % 4 === 0 ? 'highlight' : 'sage',
            x,
            y,
            z: topZ + 0.008,
            rotX: Math.PI / 2 - 0.85,
            rotY: 0,
            rotZ: baseAngle + 0.5,
            sx: cell * 0.56,
            sy: cell * 0.64,
            sz: cell * 0.56,
            phase: (hash % 100) * 0.06,
            flex: 1.25,
          });
        }
      }

      if (cushionMatrices.length > 0) {
        const cushionIm = new THREE.InstancedMesh(
          boxGeo,
          cushionMat,
          cushionMatrices.length
        );
        cushionIm.castShadow = true;
        cushionIm.receiveShadow = true;
        cushionMatrices.forEach((m, i) => cushionIm.setMatrixAt(i, m));
        cushionIm.instanceMatrix.needsUpdate = true;
        qrGroup.add(cushionIm);
        activeMeshes.push(cushionIm);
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

      const brushRadius = 0.40;
      const stiffness = 135;
      const damping = 10.5;
      const touchedMeshes = new Set<THREE.InstancedMesh>();

      for (let i = 0; i < plantItems.length; i++) {
        const item = plantItems[i];
        let targetX = 0;
        let targetY = 0;

        if (!prefersReducedMotion) {
          // Subtle living breeze
          targetX +=
            Math.sin(elapsed * 1.6 + item.phase) * 0.04 * item.flexibility;
          targetY +=
            Math.cos(elapsed * 1.2 + item.phase) * 0.03 * item.flexibility;

          // Gentle ripple when form syncs
          if (syncWaveRef.current > 0) {
            const wavePos = 1.0 - (1 - syncWaveRef.current) * 2.0;
            const band = Math.max(0, 1 - Math.abs(item.y - wavePos) * 3.2);
            targetX += band * 0.22 * item.flexibility;
          }

          // Mouse brush repulsion on nearby plants
          const dx = item.x - mouseX;
          const dy = item.y - mouseY;
          const dist = Math.hypot(dx, dy);
          if (dist < brushRadius && dist > 0.0001) {
            const falloff = Math.pow(1 - dist / brushRadius, 1.6);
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
      boxGeo.dispose();
      cushionMat.dispose();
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
    <div className="relative w-full max-w-[420px] mx-auto select-none flex flex-col items-center">
      {/* Stationary Left-Tilted 3D Botanical QR with Mouse-Reactive Plants */}
      <div
        ref={mountRef}
        className="w-full h-[330px] sm:h-[380px]"
        aria-label={`Interactive 3D botanical QR code for ${serviceLabel} enquiry`}
      />

      {/* Live Caption & Direct Action */}
      <div className="text-center space-y-1.5 px-4 -mt-2">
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
