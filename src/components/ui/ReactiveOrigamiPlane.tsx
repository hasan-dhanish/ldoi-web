import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

interface ReactiveOrigamiPlaneProps {
  name: string;
  organization: string;
  need: string;
  channel: 'whatsapp' | 'email';
  contactInfo: string;
  notes: string;
  isLaunching?: boolean;
  submitted?: boolean;
}

const TEX_SIZE = 1024;

function drawRealPaperBase(ctx: CanvasRenderingContext2D, shade: 'wing' | 'side') {
  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Authentic matte ivory/off-white cotton paper gradient (no grid)
  const grad = ctx.createLinearGradient(0, 0, TEX_SIZE, TEX_SIZE);
  if (shade === 'wing') {
    grad.addColorStop(0, '#FCFBF7');
    grad.addColorStop(0.55, '#F5F2E9');
    grad.addColorStop(1, '#EAE5D7');
  } else {
    grad.addColorStop(0, '#F7F5EC');
    grad.addColorStop(0.6, '#ECE8DA');
    grad.addColorStop(1, '#DFDAC8');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Subtle organic paper fibers & grain
  ctx.fillStyle = 'rgba(30, 38, 29, 0.018)';
  for (let i = 0; i < 650; i++) {
    const px = ((i * 197) % 997) * (TEX_SIZE / 997);
    const py = ((i * 313) % 991) * (TEX_SIZE / 991);
    ctx.fillRect(px, py, 2, 1.5);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
  for (let i = 0; i < 320; i++) {
    const px = ((i * 263) % 997) * (TEX_SIZE / 997);
    const py = ((i * 409) % 991) * (TEX_SIZE / 991);
    ctx.fillRect(px, py, 2, 1.5);
  }
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }
  if (lines.length < maxLines) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

/**
 * Paints the side panel of the 3D origami plane.
 * Triangle UV mapping on side panel:
 *   C (top-left tail) = (0.06, 0.90) -> (61, 102)
 *   N (right nose)    = (0.94, 0.86) -> (962, 143)
 *   K (bottom tail)   = (0.14, 0.14) -> (143, 880)
 * Safe horizontal writing region inside the triangle: x = 145..575, y = 175..565
 */
function paintSidePanelTexture(
  canvas: HTMLCanvasElement,
  {
    name,
    organization,
    need,
    channel,
    contactInfo,
    notes,
    submitted,
    mirrorSide,
  }: {
    name: string;
    organization: string;
    need: string;
    channel: 'whatsapp' | 'email';
    contactInfo: string;
    notes: string;
    submitted: boolean;
    mirrorSide?: boolean;
  }
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  drawRealPaperBase(ctx, 'side');

  ctx.save();
  if (mirrorSide) {
    // Flip horizontally for the back (-Z) side so text reads left-to-right when orbited
    ctx.translate(TEX_SIZE, 0);
    ctx.scale(-1, 1);
  }

  // Subtle shadow along the top wing-fold crease
  const foldShadow = ctx.createLinearGradient(0, 100, 0, 220);
  foldShadow.addColorStop(0, 'rgba(30, 38, 29, 0.12)');
  foldShadow.addColorStop(1, 'rgba(30, 38, 29, 0)');
  ctx.fillStyle = foldShadow;
  ctx.fillRect(0, 100, TEX_SIZE, 120);

  const x = 148;
  const maxW = 430;

  // Header
  ctx.fillStyle = '#5F7A5C';
  ctx.font = '700 18px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('TO: ELLDO TECH', x, 195);

  // FROM (Name)
  const trimmedName = name.trim();
  ctx.fillStyle = '#5F7A5C';
  ctx.font = '700 17px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('FROM', x, 240);

  ctx.fillStyle = trimmedName ? '#1E261D' : 'rgba(120, 149, 117, 0.65)';
  ctx.font = trimmedName
    ? 'italic 600 34px "Plus Jakarta Sans", "Manrope", sans-serif'
    : 'italic 400 32px "Plus Jakarta Sans", "Manrope", sans-serif';
  const nameLines = wrapTextLines(ctx, trimmedName || 'Your name', maxW, 1);
  ctx.fillText(nameLines[0], x, 278);

  // ORGANIZATION
  const trimmedOrg = organization.trim();
  ctx.fillStyle = '#5F7A5C';
  ctx.font = '700 17px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('ORGANIZATION', x, 326);

  ctx.fillStyle = trimmedOrg ? '#1E261D' : 'rgba(120, 149, 117, 0.65)';
  ctx.font = trimmedOrg
    ? 'italic 600 30px "Plus Jakarta Sans", "Manrope", sans-serif'
    : 'italic 400 28px "Plus Jakarta Sans", "Manrope", sans-serif';
  const orgLines = wrapTextLines(ctx, trimmedOrg || 'Your organization', maxW, 1);
  ctx.fillText(orgLines[0], x, 362);

  // LOOKING FOR
  ctx.fillStyle = '#5F7A5C';
  ctx.font = '700 17px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText('LOOKING FOR', x, 410);

  ctx.fillStyle = '#1E261D';
  ctx.font = 'italic 600 26px "Plus Jakarta Sans", "Manrope", sans-serif';
  const needLines = wrapTextLines(ctx, need, 340, 1);
  ctx.fillText(needLines[0], x, 444);

  // CONTACT (WhatsApp / Email)
  const trimmedContact = contactInfo.trim();
  ctx.fillStyle = '#5F7A5C';
  ctx.font = '700 17px "Plus Jakarta Sans", "Manrope", sans-serif';
  ctx.fillText(channel === 'whatsapp' ? 'WHATSAPP' : 'EMAIL', x, 490);

  ctx.fillStyle = trimmedContact ? '#1E261D' : 'rgba(120, 149, 117, 0.65)';
  ctx.font = trimmedContact
    ? 'italic 600 25px "Plus Jakarta Sans", "Manrope", sans-serif'
    : 'italic 400 24px "Plus Jakarta Sans", "Manrope", sans-serif';
  const contactFallback = channel === 'email' ? 'your@email.com' : '+91 ...';
  const contactLines = wrapTextLines(ctx, trimmedContact || contactFallback, 290, 1);
  ctx.fillText(contactLines[0], x, 522);

  // OPTIONAL NOTE
  const trimmedNotes = notes.trim();
  if (trimmedNotes) {
    ctx.fillStyle = '#3F4A3D';
    ctx.font = 'italic 500 21px "Plus Jakarta Sans", "Manrope", sans-serif';
    const noteLines = wrapTextLines(ctx, `"${trimmedNotes}"`, 230, 1);
    ctx.fillText(noteLines[0], x, 562);
  }

  // SENT Ink Stamp
  if (submitted) {
    ctx.save();
    ctx.translate(455, 250);
    ctx.rotate(-0.16);
    ctx.strokeStyle = '#243023';
    ctx.fillStyle = 'rgba(36, 48, 35, 0.1)';
    ctx.lineWidth = 4;
    ctx.strokeRect(-72, -26, 144, 52);
    ctx.fillRect(-72, -26, 144, 52);
    ctx.fillStyle = '#243023';
    ctx.font = '800 26px "Plus Jakarta Sans", "Manrope", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SENT ✓', 0, 2);
    ctx.restore();
  }

  ctx.restore();
}

function createWingPaperTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Draw clean ivory paper without any text on top of the wings
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, '#FCFBF7');
    grad.addColorStop(0.55, '#F4F1E7');
    grad.addColorStop(1, '#E7E2D2');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = 'rgba(30, 38, 29, 0.018)';
    for (let i = 0; i < 350; i++) {
      const px = ((i * 197) % 509);
      const py = ((i * 313) % 503);
      ctx.fillRect(px, py, 1.5, 1.5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
    grad.addColorStop(0, 'rgba(30, 38, 29, 0.22)');
    grad.addColorStop(0.55, 'rgba(30, 38, 29, 0.08)');
    grad.addColorStop(1, 'rgba(30, 38, 29, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildRightPointingOrigamiGeometry(): {
  wingsGeo: THREE.BufferGeometry;
  nearSideGeo: THREE.BufferGeometry;
  farSideGeo: THREE.BufferGeometry;
  wingletGeo: THREE.BufferGeometry;
  creaseLinesGeo: THREE.BufferGeometry;
} {
  // Plane points RIGHT (+X):
  const N: [number, number, number] = [1.55, 0.04, 0]; // Nose tip (pointing right)
  const C: [number, number, number] = [-1.28, 0.09, 0]; // Center spine tail
  const K: [number, number, number] = [-1.04, -0.72, 0]; // Deep bottom keel tail
  const L_tip: [number, number, number] = [-1.14, 0.24, -1.08]; // Far wingtip
  const R_tip: [number, number, number] = [-1.14, 0.24, 1.08]; // Near wingtip
  const L_wlet_f: [number, number, number] = [0.12, 0.11, -0.56];
  const L_wlet_t: [number, number, number] = [-1.18, 0.44, -1.12];
  const R_wlet_f: [number, number, number] = [0.12, 0.11, 0.56];
  const R_wlet_t: [number, number, number] = [-1.18, 0.44, 1.12];

  // Top Wings (blank real ivory paper)
  const wingsGeo = new THREE.BufferGeometry();
  wingsGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        ...N, ...C, ...L_tip,
        ...N, ...R_tip, ...C,
      ],
      3
    )
  );
  wingsGeo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute(
      [
        1, 0.5, 0, 0.5, 0.1, 0,
        1, 0.5, 0.1, 1, 0, 0.5,
      ],
      2
    )
  );
  wingsGeo.computeVertexNormals();

  // Near Side Panel (+Z side facing viewer, carries the text)
  const nearSideGeo = new THREE.BufferGeometry();
  nearSideGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        N[0], N[1], 0.005,
        C[0], C[1], 0.005,
        K[0], K[1], 0.005,
      ],
      3
    )
  );
  nearSideGeo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0.94, 0.86, 0.06, 0.9, 0.14, 0.14], 2)
  );
  nearSideGeo.computeVertexNormals();

  // Far Side Panel (-Z side, carries mirrored-UV text so it's readable when orbited)
  const farSideGeo = new THREE.BufferGeometry();
  farSideGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        N[0], N[1], -0.005,
        K[0], K[1], -0.005,
        C[0], C[1], -0.005,
      ],
      3
    )
  );
  farSideGeo.setAttribute(
    'uv',
    new THREE.Float32BufferAttribute([0.06, 0.86, 0.86, 0.14, 0.94, 0.9], 2)
  );
  farSideGeo.computeVertexNormals();

  // Upturned Origami Winglets
  const wingletGeo = new THREE.BufferGeometry();
  wingletGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        ...L_wlet_f, ...L_tip, ...L_wlet_t,
        ...R_wlet_f, ...R_wlet_t, ...R_tip,
      ],
      3
    )
  );
  wingletGeo.computeVertexNormals();

  // Crisp Fold Crease Edges
  const creaseLinesGeo = new THREE.BufferGeometry();
  creaseLinesGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        ...N, ...C,
        ...N, ...K,
        ...C, ...K,
        ...N, ...L_tip,
        ...N, ...R_tip,
        ...L_tip, ...C,
        ...R_tip, ...C,
        ...L_wlet_f, ...L_wlet_t,
        ...L_tip, ...L_wlet_t,
        ...R_wlet_f, ...R_wlet_t,
        ...R_tip, ...R_wlet_t,
      ],
      3
    )
  );

  return { wingsGeo, nearSideGeo, farSideGeo, wingletGeo, creaseLinesGeo };
}

export const ReactiveOrigamiPlane: React.FC<ReactiveOrigamiPlaneProps> = ({
  name,
  organization,
  need,
  channel,
  contactInfo,
  notes,
  isLaunching = false,
  submitted = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const mountRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const nearCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const farCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const nearTexRef = useRef<THREE.CanvasTexture | null>(null);
  const farTexRef = useRef<THREE.CanvasTexture | null>(null);
  const launchStateRef = useRef({ isLaunching, submitted });

  useEffect(() => {
    launchStateRef.current = { isLaunching, submitted };
  }, [isLaunching, submitted]);

  // Repaint side-panel textures whenever form inputs change
  useEffect(() => {
    const payload = { name, organization, need, channel, contactInfo, notes, submitted };
    if (nearCanvasRef.current && nearTexRef.current) {
      paintSidePanelTexture(nearCanvasRef.current, { ...payload, mirrorSide: false });
      nearTexRef.current.needsUpdate = true;
    }
    if (farCanvasRef.current && farTexRef.current) {
      paintSidePanelTexture(farCanvasRef.current, { ...payload, mirrorSide: true });
      farTexRef.current.needsUpdate = true;
    }
  }, [name, organization, need, channel, contactInfo, notes, submitted]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 390;

    const scene = new THREE.Scene();

    // 3/4 side-profile camera so the plane points right and the side panel is prominent
    const camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
    camera.position.set(0.15, 0.92, 4.75);
    camera.lookAt(0.05, -0.14, 0);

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
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

    // Side panel textures
    const nearCanvas = document.createElement('canvas');
    nearCanvas.width = TEX_SIZE;
    nearCanvas.height = TEX_SIZE;
    nearCanvasRef.current = nearCanvas;
    paintSidePanelTexture(nearCanvas, {
      name,
      organization,
      need,
      channel,
      contactInfo,
      notes,
      submitted,
      mirrorSide: false,
    });
    const nearTex = new THREE.CanvasTexture(nearCanvas);
    nearTex.colorSpace = THREE.SRGBColorSpace;
    nearTex.anisotropy = maxAniso;
    nearTexRef.current = nearTex;

    const farCanvas = document.createElement('canvas');
    farCanvas.width = TEX_SIZE;
    farCanvas.height = TEX_SIZE;
    farCanvasRef.current = farCanvas;
    paintSidePanelTexture(farCanvas, {
      name,
      organization,
      need,
      channel,
      contactInfo,
      notes,
      submitted,
      mirrorSide: true,
    });
    const farTex = new THREE.CanvasTexture(farCanvas);
    farTex.colorSpace = THREE.SRGBColorSpace;
    farTex.anisotropy = maxAniso;
    farTexRef.current = farTex;

    const wingTex = createWingPaperTexture();
    wingTex.anisotropy = maxAniso;

    // Warm natural lighting for real matte paper
    const ambient = new THREE.AmbientLight('#FAF9F5', 1.45);
    scene.add(ambient);

    const hemi = new THREE.HemisphereLight('#FFFFFF', '#9CA88F', 0.75);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#FFFDF8', 1.25);
    keyLight.position.set(2.8, 4.5, 4.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DCE2CE', 0.55);
    rimLight.position.set(-3.5, 1.8, -3.5);
    scene.add(rimLight);

    // Smaller, sleek 3D Origami Plane Group
    const planeGroup = new THREE.Group();
    planeGroup.scale.setScalar(0.76);
    scene.add(planeGroup);

    const { wingsGeo, nearSideGeo, farSideGeo, wingletGeo, creaseLinesGeo } =
      buildRightPointingOrigamiGeometry();

    const wingMat = new THREE.MeshStandardMaterial({
      map: wingTex,
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const nearSideMat = new THREE.MeshStandardMaterial({
      map: nearTex,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.FrontSide,
    });
    const farSideMat = new THREE.MeshStandardMaterial({
      map: farTex,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.FrontSide,
    });
    const wingletMat = new THREE.MeshStandardMaterial({
      color: '#F2EFE6',
      roughness: 0.92,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    const creaseMat = new THREE.LineBasicMaterial({
      color: '#1E261D',
      transparent: true,
      opacity: 0.16,
    });

    planeGroup.add(new THREE.Mesh(wingsGeo, wingMat));
    planeGroup.add(new THREE.Mesh(nearSideGeo, nearSideMat));
    planeGroup.add(new THREE.Mesh(farSideGeo, farSideMat));
    planeGroup.add(new THREE.Mesh(wingletGeo, wingletMat));
    planeGroup.add(new THREE.LineSegments(creaseLinesGeo, creaseMat));

    // Soft floating shadow underneath
    const shadowTex = createSoftShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.8, 1.9);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.set(0, -0.95, 0);
    scene.add(shadowMesh);

    let pointerX = 0;
    let pointerY = 0;
    let dragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragRotY = 0;
    let dragRotX = 0;

    const onWindowPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointerX = Math.max(-1, Math.min(1, (e.clientX - cx) / 460));
      pointerY = Math.max(-1, Math.min(1, (e.clientY - cy) / 380));

      if (dragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        dragRotY += dx * 0.009;
        dragRotX = Math.max(-0.65, Math.min(0.65, dragRotX + dy * 0.0065));
        lastDragX = e.clientX;
        lastDragY = e.clientY;
      }
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      dragging = true;
      setIsDragging(true);
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    };

    const onWindowPointerUp = () => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);
    };

    window.addEventListener('pointermove', onWindowPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    window.addEventListener('pointerup', onWindowPointerUp);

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
    let launchProgress = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!dragging) {
        dragRotY *= Math.pow(0.06, dt);
        dragRotX *= Math.pow(0.06, dt);
      }

      const { isLaunching: launching } = launchStateRef.current;
      if (launching && !prefersReducedMotion) {
        launchProgress = Math.min(1, launchProgress + dt * 1.45);
      } else {
        launchProgress = Math.max(0, launchProgress - dt * 2.2);
      }

      const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.6) * 0.045;
      const idleBank = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.1) * 0.025;

      // Subtle tilt toward cursor while keeping the right-pointing side profile clear
      const targetRotX = (prefersReducedMotion ? 0 : pointerY * 0.12) + dragRotX + idleBank;
      const targetRotY = (prefersReducedMotion ? 0 : pointerX * 0.18) + dragRotY - 0.14;
      const targetRotZ = (prefersReducedMotion ? 0 : -pointerY * 0.08) + launchProgress * 0.28;

      planeGroup.rotation.x += (targetRotX - planeGroup.rotation.x) * 0.1;
      planeGroup.rotation.y += (targetRotY - planeGroup.rotation.y) * 0.1;
      planeGroup.rotation.z += (targetRotZ - planeGroup.rotation.z) * 0.1;

      // Flies right (+X) and up (+Y) on launch
      planeGroup.position.x = launchProgress * 4.2;
      planeGroup.position.y = floatY + launchProgress * 1.5;

      shadowMesh.position.x = planeGroup.position.x;
      shadowMesh.scale.setScalar(Math.max(0.3, 1 - launchProgress * 0.65 - floatY * 0.35));
      shadowMat.opacity = Math.max(0, 0.8 * (1 - launchProgress));

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onWindowPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      window.removeEventListener('pointerup', onWindowPointerUp);

      wingsGeo.dispose();
      nearSideGeo.dispose();
      farSideGeo.dispose();
      wingletGeo.dispose();
      creaseLinesGeo.dispose();
      shadowGeo.dispose();
      wingMat.dispose();
      nearSideMat.dispose();
      farSideMat.dispose();
      wingletMat.dispose();
      creaseMat.dispose();
      shadowMat.dispose();
      nearTex.dispose();
      farTex.dispose();
      wingTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // Intentionally mount WebGL scene once; dynamic props update via CanvasTexture ref effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  const filledCount = [name.trim(), organization.trim(), contactInfo.trim()].filter(Boolean).length;

  return (
    <div className="relative w-full max-w-[520px] mx-auto select-none">
      {/* Subtle status bar */}
      <div className="flex items-center justify-between px-4 mb-0.5">
        <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#3F4A3D]/80">
          <span
            className={`w-2 h-2 rounded-full transition-colors duration-300 ${
              submitted
                ? 'bg-[#5F7A5C]'
                : filledCount === 3
                  ? 'bg-[#789575] animate-pulse'
                  : 'bg-[#1E261D]/25'
            }`}
          />
          <span>
            {submitted
              ? 'Origami Dispatched'
              : isLaunching
                ? 'Launching...'
                : filledCount === 3
                  ? 'Ready for takeoff · Drag to spin'
                  : 'Origami Draft · Drag to spin'}
          </span>
        </div>
        <span className="text-[11px] font-medium text-[#3F4A3D]/70 tabular-nums">
          {submitted ? 'Sent' : `${filledCount}/3 inked`}
        </span>
      </div>

      {/* Real 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className={`w-full h-[360px] sm:h-[400px] ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        aria-label="Interactive 3D origami paper plane pointing right with your contact details on its sides"
      />
    </div>
  );
};
