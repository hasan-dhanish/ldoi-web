import React, { useEffect, useMemo, useRef } from 'react';
import QRCode from 'qrcode';
import * as THREE from 'three';

interface Reactive3DQrProps {
  value: string;
  channel: 'whatsapp' | 'email';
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

export const Reactive3DQr: React.FC<Reactive3DQrProps> = ({
  value,
  channel,
  countdown = null,
  redirectUrl = null,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Low error correction ('L') + no center cutout keeps the QR sparse and easy to scan
  const qrData = useMemo(() => {
    const qr = QRCode.create(value || 'https://wa.me/917904187345', {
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
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Even, high-contrast studio lighting so dark modules stay crisp and scannable
    scene.add(new THREE.AmbientLight('#FFFFFF', 1.45));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#CBD5C0', 0.55));

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 0.95);
    keyLight.position.set(2.2, 2.8, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1.0;
    keyLight.shadow.camera.far = 12.0;
    keyLight.shadow.camera.left = -1.6;
    keyLight.shadow.camera.right = 1.6;
    keyLight.shadow.camera.top = 1.6;
    keyLight.shadow.camera.bottom = -1.6;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.012;
    keyLight.shadow.radius = 2.0;
    scene.add(keyLight);

    // Static, non-reactive 3D card tilted slightly to the left
    const rootGroup = new THREE.Group();
    rootGroup.rotation.set(0.04, -0.15, 0.03);
    scene.add(rootGroup);

    // Outer sage-forest frame backing
    const frameGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.58, 2.58, 0.24),
      {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.03,
        bevelSize: 0.03,
        bevelSegments: 3,
      }
    );
    frameGeo.center();
    const frameMat = new THREE.MeshStandardMaterial({
      color: '#789575',
      roughness: 0.78,
      metalness: 0.04,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.z = -0.11;
    frameMesh.receiveShadow = true;
    rootGroup.add(frameMesh);

    // Crisp bright matte card face for maximum QR quiet-zone contrast
    const plaqueGeo = new THREE.ExtrudeGeometry(
      buildRoundedRectShape(2.42, 2.42, 0.18),
      {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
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
    plaqueMesh.position.z = -0.025;
    plaqueMesh.receiveShadow = true;
    rootGroup.add(plaqueMesh);

    const qrGroup = new THREE.Group();
    rootGroup.add(qrGroup);

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const moduleMat = new THREE.MeshStandardMaterial({
      color: '#111810',
      roughness: 0.88,
      metalness: 0.0,
    });

    let activeMesh: THREE.InstancedMesh | null = null;

    const renderScene = () => {
      renderer.render(scene, camera);
    };

    const rebuildModules = (size: number, data: Uint8Array) => {
      if (activeMesh) {
        qrGroup.remove(activeMesh);
        activeMesh.dispose();
        activeMesh = null;
      }

      // Generous quiet zone inside the 2.42 card face
      const area = 1.84;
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
          const heightZ = isFinder(r, c) ? 0.052 : 0.038;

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

      renderScene();
    };

    rebuildModulesRef.current = rebuildModules;
    rebuildModules(qrData.size, qrData.data);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderScene();
      }
    });
    ro.observe(container);

    return () => {
      ro.disconnect();
      if (activeMesh) {
        activeMesh.dispose();
      }
      frameGeo.dispose();
      frameMat.dispose();
      plaqueGeo.dispose();
      plaqueMat.dispose();
      boxGeo.dispose();
      moduleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Scene mounts once; live QR updates flow via rebuildModulesRef
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const serviceLabel = channel === 'whatsapp' ? 'WhatsApp' : 'Email';

  return (
    <div className="relative w-full max-w-[420px] mx-auto select-none flex flex-col items-center">
      {/* Stationary Left-Tilted 3D Scannable QR Card */}
      <div
        ref={mountRef}
        className="w-full h-[330px] sm:h-[380px]"
        aria-label={`3D scannable QR code for ${serviceLabel} enquiry`}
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
            with your details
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
