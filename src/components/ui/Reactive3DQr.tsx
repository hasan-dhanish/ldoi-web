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

function buildBezelRingShape(
  outerW: number,
  outerH: number,
  outerR: number,
  innerW: number,
  innerH: number,
  innerR: number
): THREE.Shape {
  const outer = buildRoundedRectShape(outerW, outerH, outerR);
  const hole = buildRoundedRectShape(innerW, innerH, innerR);
  outer.holes.push(hole);
  return outer;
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
  const syncSweepRef = useRef<number>(0);

  // Short URL + 'L' error correction keeps the QR sparse (Version 2-3) and ultra-scannable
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
      syncSweepRef.current = 1.0;
    }
  }, [syncPulse]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 400;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    camera.position.set(0, 0.02, 5.55);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Balanced studio lighting for crisp QR contrast + metallic bezel highlights
    scene.add(new THREE.AmbientLight('#FFFFFF', 1.35));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#93AF90', 0.55));

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.05);
    keyLight.position.set(2.2, 2.8, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 12.0;
    keyLight.shadow.camera.left = -1.7;
    keyLight.shadow.camera.right = 1.7;
    keyLight.shadow.camera.top = 1.7;
    keyLight.shadow.camera.bottom = -1.7;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.012;
    keyLight.shadow.radius = 2.0;
    scene.add(keyLight);

    // Reactive pointer-tracking specular light (glides over tech chassis & block edges)
    const pointerLight = new THREE.PointLight('#A7F3D0', 0.0, 4.2, 1.6);
    pointerLight.position.set(0, 0, 1.35);
    scene.add(pointerLight);

    // Stationary 3D tech card tilted slightly to the left (card itself never tilts on hover)
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.04, -0.15, 0.03);
    scene.add(rootGroup);

    // 1. Machined dark-anodized aluminum outer tech chassis
    const chassisGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.68, 2.68, 0.25),
      {
        depth: 0.16,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.035,
        bevelSegments: 3,
      }
    );
    chassisGeo.center();
    const chassisMat = new THREE.MeshStandardMaterial({
      color: '#1E261D',
      roughness: 0.34,
      metalness: 0.58,
    });
    const chassisMesh = new THREE.Mesh(chassisGeo, chassisMat);
    chassisMesh.position.z = -0.12;
    chassisMesh.receiveShadow = true;
    rootGroup.add(chassisMesh);

    // 2. Reactive LED perimeter ring around the QR face
    const ledGeo = new THREE.ExtrudeGeometry(
      buildBezelRingShape(2.50, 2.50, 0.20, 2.38, 2.38, 0.17),
      {
        depth: 0.03,
        bevelEnabled: false,
      }
    );
    ledGeo.center();
    const ledMat = new THREE.MeshStandardMaterial({
      color: '#789575',
      emissive: new THREE.Color('#6EE7B7'),
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.1,
    });
    const ledMesh = new THREE.Mesh(ledGeo, ledMat);
    ledMesh.position.z = 0.004;
    rootGroup.add(ledMesh);

    // 3. Corner precision titanium rivets (outside QR quiet zone)
    const pinGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.03, 18);
    pinGeo.rotateX(Math.PI / 2);
    const pinMat = new THREE.MeshStandardMaterial({
      color: '#C7D3C2',
      roughness: 0.22,
      metalness: 0.85,
    });
    const pinOffset = 1.24;
    const pinCoords: [number, number][] = [
      [-pinOffset, pinOffset],
      [pinOffset, pinOffset],
      [-pinOffset, -pinOffset],
      [pinOffset, -pinOffset],
    ];
    for (const [px, py] of pinCoords) {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(px, py, 0.012);
      rootGroup.add(pin);
    }

    // 4. Crisp bright matte card face for maximum QR quiet-zone contrast
    const plaqueGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.36, 2.36, 0.16),
      {
        depth: 0.055,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      }
    );
    plaqueGeo.center();
    const plaqueMat = new THREE.MeshStandardMaterial({
      color: '#FAFBF5',
      roughness: 0.94,
      metalness: 0.0,
    });
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.z = -0.022;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    // 5. Subtle telemetry laser sweep bar (animates briefly on live form sync)
    const sweepGeo = new THREE.PlaneGeometry(2.26, 0.028);
    const sweepMat = new THREE.MeshBasicMaterial({
      color: '#6EE7B7',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sweepMesh = new THREE.Mesh(sweepGeo, sweepMat);
    sweepMesh.position.set(0, 0, 0.085);
    rootGroup.add(sweepMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const moduleMat = new THREE.MeshStandardMaterial({
      color: '#10170F',
      roughness: 0.55,
      metalness: 0.12,
    });

    let activeMesh: THREE.InstancedMesh | null = null;

    const rebuildModules = (size: number, data: Uint8Array) => {
      if (activeMesh) {
        qrGroup.remove(activeMesh);
        activeMesh.dispose();
        activeMesh = null;
      }

      const area = 1.80;
      const cell = area / size;
      const offset = -area / 2 + cell / 2;

      const isFinder = (r: number, c: number) =>
        (r < 7 && c < 7) ||
        (r < 7 && c >= size - 7) ||
        (r >= size - 7 && c < 7);

      const matrices: THREE.Matrix4[] = [];
      const dummy = new THREE.Object3D();

      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!data[r * size + c]) continue;

          const x = offset + c * cell;
          const y = -(offset + r * cell);
          const heightZ = isFinder(r, c) ? 0.058 : 0.042;

          dummy.position.set(x, y, 0.012 + heightZ / 2);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(cell * 0.985, cell * 0.985, heightZ);
          dummy.updateMatrix();
          matrices.push(dummy.matrix.clone());
        }
      }

      if (matrices.length > 0) {
        const im = new THREE.InstancedMesh(boxGeo, moduleMat, matrices.length);
        im.castShadow = true;
        im.receiveShadow = true;
        matrices.forEach((m, i) => im.setMatrixAt(i, m));
        im.instanceMatrix.needsUpdate = true;
        qrGroup.add(im);
        activeMesh = im;
      }
    };

    rebuildModulesRef.current = rebuildModules;
    rebuildModules(qrData.size, qrData.data);

    // Track pointer position for reactive lighting (without moving the card)
    let pointerInside = false;
    let targetLightX = 0;
    let targetLightY = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      targetLightX = nx * 1.65;
      targetLightY = ny * 1.65;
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

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      // Smoothly glide reactive specular light over the tech chassis
      const targetIntensity = pointerInside && !prefersReducedMotion ? 1.55 : 0.0;
      pointerLight.intensity += (targetIntensity - pointerLight.intensity) * Math.min(1, dt * 8);
      pointerLight.position.x += (targetLightX - pointerLight.position.x) * Math.min(1, dt * 10);
      pointerLight.position.y += (targetLightY - pointerLight.position.y) * Math.min(1, dt * 10);

      // Subtle LED perimeter pulse + sync boost
      const breathe = prefersReducedMotion ? 0.35 : 0.28 + Math.sin(elapsed * 2.2) * 0.1;
      const hoverBoost = pointerInside ? 0.35 : 0;
      const syncBoost = syncSweepRef.current * 0.65;
      ledMat.emissiveIntensity = breathe + hoverBoost + syncBoost;

      // Telemetry sweep animation on form sync
      if (syncSweepRef.current > 0.001 && !prefersReducedMotion) {
        syncSweepRef.current = Math.max(0, syncSweepRef.current - dt * 1.6);
        const progress = 1 - syncSweepRef.current;
        sweepMesh.position.y = 1.05 - progress * 2.1;
        sweepMat.opacity = Math.sin(progress * Math.PI) * 0.45;
      } else {
        syncSweepRef.current = 0;
        sweepMat.opacity = 0;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);

      if (activeMesh) activeMesh.dispose();
      chassisGeo.dispose();
      chassisMat.dispose();
      ledGeo.dispose();
      ledMat.dispose();
      pinGeo.dispose();
      pinMat.dispose();
      plaqueGeo.dispose();
      plaqueMat.dispose();
      sweepGeo.dispose();
      sweepMat.dispose();
      boxGeo.dispose();
      moduleMat.dispose();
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
      {/* Stationary Left-Tilted Reactive 3D Tech QR */}
      <div
        ref={mountRef}
        className="w-full h-[330px] sm:h-[380px]"
        aria-label={`Interactive 3D QR badge for ${serviceLabel} enquiry`}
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
