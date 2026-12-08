import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { registerLoadingTask } from '../../lib/loadingRegistry';

interface FloatingEntry {
  group: THREE.Group;
  side: 'left' | 'right';
  offsetX: number;
  offsetY: number;
  offsetZ: number;
  baseRot: [number, number, number];
  basePos: THREE.Vector3;
  floatSpeed: number;
  floatAmp: number;
  phase: number;
  lockRotation?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createRoundedSlabGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number
): THREE.BufferGeometry {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.45, hh * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();

  // Normalize UVs on front/back faces to [0, 1]
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uv.setXY(i, x / width + 0.5, y / height + 0.5);
  }
  uv.needsUpdate = true;
  return geo;
}

function createDashboardTexture(maxAniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 682;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  // Warm cream glass surface
  ctx.fillStyle = '#F8F4EC';
  ctx.fillRect(0, 0, W, H);

  // Top browser chrome
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  ctx.fillRect(0, 61, W, 1.5);

  const dots = ['#F26422', '#E5A93B', '#3E8E63'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(36 + i * 24, 31, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Search bar pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  drawRoundedRect(ctx, 260, 16, 480, 30, 15);
  ctx.fill();

  // Left sidebar
  ctx.fillStyle = '#F2ECE1';
  ctx.fillRect(0, 62, 160, H - 62);
  ctx.fillStyle = '#F26422';
  drawRoundedRect(ctx, 24, 96, 44, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(46, 108);
  ctx.lineTo(58, 118);
  ctx.lineTo(58, 130);
  ctx.lineTo(34, 130);
  ctx.lineTo(34, 118);
  ctx.closePath();
  ctx.fill();

  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i === 0 ? 'rgba(242, 100, 34, 0.14)' : 'rgba(24, 23, 22, 0.07)';
    drawRoundedRect(ctx, 24, 168 + i * 56, 112, 34, 10);
    ctx.fill();
  }

  // Main Analytics Card (Bar Chart)
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 196, 98, 460, 370, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.06)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle horizontal grid lines
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.05)';
  for (let g = 0; g < 4; g++) {
    const gy = 175 + g * 64;
    ctx.beginPath();
    ctx.moveTo(226, gy);
    ctx.lineTo(626, gy);
    ctx.stroke();
  }

  const barHeights = [105, 165, 135, 230, 180, 255];
  barHeights.forEach((bh, i) => {
    const bx = 242 + i * 64;
    const by = 428 - bh;
    const grad = ctx.createLinearGradient(0, by, 0, 428);
    grad.addColorStop(0, '#F26422');
    grad.addColorStop(1, 'rgba(242, 100, 34, 0.45)');
    ctx.fillStyle = grad;
    drawRoundedRect(ctx, bx, by, 38, bh, 10);
    ctx.fill();
  });

  // Right Calendar / Schedule Grid Card
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 684, 98, 304, 370, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.06)';
  ctx.stroke();

  ctx.fillStyle = '#181716';
  ctx.font = '700 22px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('Schedule', 712, 144);

  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 5; col++) {
      const cx = 712 + col * 52;
      const cy = 176 + row * 58;
      const highlight = (row === 1 && col === 2) || (row === 2 && col === 4);
      ctx.fillStyle = highlight ? '#F26422' : '#F3EDE2';
      drawRoundedRect(ctx, cx, cy, 40, 40, 10);
      ctx.fill();
    }
  }

  // Bottom Status Strip
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 196, 496, 792, 148, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 100, 34, 0.14)';
  drawRoundedRect(ctx, 224, 528, 180, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#F26422';
  ctx.font = '700 15px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('CLOUD + EDGE LIVE', 242, 549);

  ctx.fillStyle = '#181716';
  ctx.font = '700 26px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('0.4s Real-time Sync · 4 Portals Active', 224, 602);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCodeWindowTexture(maxAniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 672;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  ctx.fillStyle = '#181716';
  ctx.fillRect(0, 0, W, H);

  // Top bar
  ctx.fillStyle = '#22201E';
  ctx.fillRect(0, 0, W, 72);
  const dots = ['#F26422', '#E5A93B', '#3E8E63'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(44 + i * 28, 36, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // </> badge
  ctx.fillStyle = '#F26422';
  ctx.font = '700 108px "JetBrains Mono", Consolas, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText('</>', 86, 260);

  // Code lines
  const lines = [
    { x: 350, y: 175, w: 380, col: 'rgba(246, 242, 234, 0.78)' },
    { x: 350, y: 235, w: 490, col: 'rgba(242, 100, 34, 0.85)' },
    { x: 390, y: 295, w: 410, col: 'rgba(246, 242, 234, 0.42)' },
    { x: 390, y: 355, w: 320, col: 'rgba(246, 242, 234, 0.65)' },
    { x: 350, y: 415, w: 460, col: 'rgba(242, 100, 34, 0.6)' },
    { x: 100, y: 505, w: 540, col: 'rgba(246, 242, 234, 0.25)' },
    { x: 100, y: 565, w: 360, col: 'rgba(246, 242, 234, 0.18)' },
  ];
  for (const l of lines) {
    ctx.fillStyle = l.col;
    drawRoundedRect(ctx, l.x, l.y, l.w, 22, 11);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createHardwareSchematicTexture(maxAniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 682;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  // Warm cream glass surface matching the left dashboard window
  ctx.fillStyle = '#F8F4EC';
  ctx.fillRect(0, 0, W, H);

  // Top header chrome
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(0, 0, W, 62);
  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  ctx.fillRect(0, 61, W, 1.5);

  const dots = ['#F26422', '#E5A93B', '#3E8E63'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(36 + i * 24, 31, 7.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top pill label
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  drawRoundedRect(ctx, 320, 16, 384, 30, 15);
  ctx.fill();
  ctx.fillStyle = 'rgba(24, 23, 22, 0.6)';
  ctx.font = '700 13px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('LDOI · EDGE PCB SCHEMATIC REV 2.4', 512, 31);
  ctx.textAlign = 'left';

  // Left/Center PCB Blueprint Card
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 36, 94, 592, 376, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.07)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle PCB blueprint dot grid
  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  for (let gx = 68; gx <= 596; gx += 36) {
    for (let gy = 126; gy <= 438; gy += 36) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Orthogonal + 45-deg PCB copper traces radiating from center IC
  const cx = 332;
  const cy = 282;
  const tracePaths: Array<{ pts: Array<[number, number]>; orange?: boolean }> = [
    { pts: [[cx - 72, cy - 36], [cx - 140, cy - 36], [cx - 172, cy - 68], [108, cy - 68]], orange: true },
    { pts: [[cx - 72, cy], [cx - 130, cy], [cx - 160, cy + 28], [108, cy + 28]] },
    { pts: [[cx - 72, cy + 36], [cx - 120, cy + 36], [cx - 150, cy + 88], [108, cy + 88]], orange: true },
    { pts: [[cx + 72, cy - 36], [cx + 140, cy - 36], [cx + 170, cy - 72], [556, cy - 72]], orange: true },
    { pts: [[cx + 72, cy], [cx + 135, cy], [cx + 165, cy + 24], [556, cy + 24]] },
    { pts: [[cx + 72, cy + 36], [cx + 125, cy + 36], [cx + 155, cy + 88], [556, cy + 88]], orange: true },
    { pts: [[cx - 28, cy - 72], [cx - 28, 146]], orange: true },
    { pts: [[cx + 28, cy - 72], [cx + 28, 146]] },
    { pts: [[cx - 28, cy + 72], [cx - 28, 418]] },
    { pts: [[cx + 28, cy + 72], [cx + 28, 418]], orange: true },
  ];

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const tr of tracePaths) {
    ctx.strokeStyle = tr.orange ? '#F26422' : 'rgba(24, 23, 22, 0.25)';
    ctx.lineWidth = tr.orange ? 4.5 : 3;
    ctx.beginPath();
    tr.pts.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    // Terminal via pad
    const [ex, ey] = tr.pts[tr.pts.length - 1];
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex, ey, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = tr.orange ? '#F26422' : 'rgba(24, 23, 22, 0.45)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Central QFN Silicon IC Package
  ctx.fillStyle = '#181716';
  drawRoundedRect(ctx, cx - 72, cy - 72, 144, 144, 18);
  ctx.fill();
  ctx.strokeStyle = '#F26422';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, cx - 54, cy - 54, 108, 108, 10);
  ctx.stroke();

  // Pin-1 orientation dot
  ctx.fillStyle = '#F26422';
  ctx.beginPath();
  ctx.arc(cx - 38, cy - 38, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#F6F2EA';
  ctx.font = '700 20px "JetBrains Mono", Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MCU', cx, cy + 2);
  ctx.textAlign = 'left';

  // Right Panel: I/O & Relay Port Matrix
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 656, 94, 332, 376, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.07)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#181716';
  ctx.font = '700 22px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('I/O & Relays', 686, 138);

  const ports = [
    { label: 'GPIO', active: true },
    { label: 'SPI', active: false },
    { label: 'UART', active: false },
    { label: 'RFID', active: true },
    { label: 'BELL', active: true },
    { label: '3.3V', active: false },
    { label: '5.0V', active: false },
    { label: 'GATE', active: true },
  ];
  ports.forEach((port, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = 686 + col * 140;
    const py = 170 + row * 68;
    ctx.fillStyle = port.active ? '#F26422' : '#F3EDE2';
    drawRoundedRect(ctx, px, py, 126, 52, 12);
    ctx.fill();
    ctx.fillStyle = port.active ? '#FFFFFF' : '#181716';
    ctx.font = '700 16px "JetBrains Mono", Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(port.label, px + 63, py + 27);
  });
  ctx.textAlign = 'left';

  // Bottom Status Strip
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, 36, 496, 952, 148, 22);
  ctx.fill();
  ctx.fillStyle = 'rgba(242, 100, 34, 0.14)';
  drawRoundedRect(ctx, 64, 528, 210, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#F26422';
  ctx.font = '700 15px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('EDGE RELAY READY', 82, 545);

  ctx.fillStyle = '#181716';
  ctx.font = '700 26px "Plus Jakarta Sans", Inter, sans-serif';
  ctx.fillText('0.4ms Hardware Trigger · RFID & Bell Sync', 64, 600);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createEdgeTelemetryTexture(maxAniso: number): THREE.CanvasTexture {
  const W = 1024;
  const H = 672;
  const canvas = document.createElement('canvas');
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);

  ctx.fillStyle = '#181716';
  ctx.fillRect(0, 0, W, H);

  // Top bar
  ctx.fillStyle = '#22201E';
  ctx.fillRect(0, 0, W, 72);
  const dots = ['#F26422', '#E5A93B', '#3E8E63'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(44 + i * 28, 36, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = 'rgba(246, 242, 234, 0.55)';
  ctx.font = '700 18px "JetBrains Mono", Consolas, monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText('EDGE TELEMETRY', 152, 36);

  // Crisp square-wave / PWM signal trace
  ctx.strokeStyle = '#F26422';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  const baseY = 260;
  const highY = 155;
  ctx.moveTo(86, baseY);
  ctx.lineTo(175, baseY);
  ctx.lineTo(175, highY);
  ctx.lineTo(310, highY);
  ctx.lineTo(310, baseY);
  ctx.lineTo(430, baseY);
  ctx.lineTo(430, highY);
  ctx.lineTo(595, highY);
  ctx.lineTo(595, baseY);
  ctx.lineTo(725, baseY);
  ctx.lineTo(725, highY);
  ctx.lineTo(865, highY);
  ctx.lineTo(865, baseY);
  ctx.lineTo(938, baseY);
  ctx.stroke();

  // Telemetry bars below waveform
  const bars = [
    { x: 86, y: 365, w: 320, col: '#F26422' },
    { x: 434, y: 365, w: 504, col: 'rgba(246, 242, 234, 0.65)' },
    { x: 86, y: 440, w: 560, col: 'rgba(246, 242, 234, 0.35)' },
    { x: 674, y: 440, w: 264, col: 'rgba(242, 100, 34, 0.7)' },
    { x: 86, y: 515, w: 420, col: 'rgba(246, 242, 234, 0.22)' },
  ];
  for (const b of bars) {
    ctx.fillStyle = b.col;
    drawRoundedRect(ctx, b.x, b.y, b.w, 24, 12);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  grad.addColorStop(0, 'rgba(24, 23, 22, 0.18)');
  grad.addColorStop(0.55, 'rgba(24, 23, 22, 0.06)');
  grad.addColorStop(1, 'rgba(24, 23, 22, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

function createOrangeGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 250);
  grad.addColorStop(0, 'rgba(242, 100, 34, 0.42)');
  grad.addColorStop(0.42, 'rgba(242, 100, 34, 0.18)');
  grad.addColorStop(0.75, 'rgba(242, 100, 34, 0.05)');
  grad.addColorStop(1, 'rgba(242, 100, 34, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const HeroFloatingModels: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
    camera.position.set(0, 0, 10.5);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    // Studio HDRI reflections for metals, bearings, silicon & glass
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();

    const hemiLight = new THREE.HemisphereLight(0xf6f2ea, 0x181716, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.9);
    keyLight.position.set(4, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xf26422, 1.15);
    rimLight.position.set(-6, -2, -4);
    scene.add(rimLight);

    const entries: FloatingEntry[] = [];
    const shadowTex = createShadowTexture();
    const shadows: Array<{ mesh: THREE.Mesh; side: 'left' | 'right' }> = [];

    const addShadow = (side: 'left' | 'right') => {
      const geo = new THREE.PlaneGeometry(3.6, 1.2);
      const mat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(0, -1.75, 0);
      scene.add(mesh);
      shadows.push({ mesh, side });
    };

    addShadow('left');
    addShadow('right');

    const registerEntry = (
      group: THREE.Group,
      opts: Omit<FloatingEntry, 'group' | 'basePos'>
    ) => {
      group.rotation.set(opts.baseRot[0], opts.baseRot[1], opts.baseRot[2]);
      scene.add(group);
      entries.push({ ...opts, group, basePos: new THREE.Vector3() });
    };

    // --- LEFT: SOFTWARE ENGINEERING CLUSTER ---
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf26422,
      roughness: 0.32,
      metalness: 0.15,
      envMapIntensity: 0.85,
      transparent: true,
      opacity: 0.88,
      depthTest: false,
      depthWrite: false,
    });
    const orangeMat = new THREE.MeshStandardMaterial({
      color: 0xf26422,
      roughness: 0.32,
      metalness: 0.15,
      envMapIntensity: 0.85,
    });
    const silverMetalMat = new THREE.MeshStandardMaterial({
      color: 0xd6d2ca,
      roughness: 0.24,
      metalness: 0.88,
      envMapIntensity: 1.0,
    });

    const espGlowTex = createOrangeGlowTexture();

    // 0. Left Software Orbit Ring (rendered behind glow & cards)
    const orbitGeo = new THREE.TorusGeometry(1.3, 0.008, 16, 128);
    const leftOrbitGroup = new THREE.Group();
    const leftOrbitMesh = new THREE.Mesh(orbitGeo, ringMat);
    leftOrbitMesh.renderOrder = 0;
    leftOrbitGroup.add(leftOrbitMesh);
    registerEntry(leftOrbitGroup, {
      side: 'left',
      offsetX: -0.2,
      offsetY: -0.1,
      offsetZ: -0.35,
      baseRot: [1.22, 0.28, -0.4],
      floatSpeed: 0.45,
      floatAmp: 0.035,
      phase: 0.6,
    });

    // Soft orange glow behind software cards (in front of ring)
    const leftGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: espGlowTex,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
    );
    leftGlowMesh.renderOrder = 1;
    const leftGlowGroup = new THREE.Group();
    leftGlowGroup.add(leftGlowMesh);
    registerEntry(leftGlowGroup, {
      side: 'left',
      offsetX: 0.0,
      offsetY: -0.05,
      offsetZ: -0.15,
      baseRot: [0, 0, 0],
      floatSpeed: 0.55,
      floatAmp: 0.05,
      phase: 0.2,
      lockRotation: true,
    });

    // 1. Glassmorphic Light Dashboard Window — adjust `baseRot: [x, y, z]` to tilt
    const dashTex = createDashboardTexture(maxAniso);
    const dashGeo = createRoundedSlabGeometry(2.25, 1.5, 0.036, 0.11);
    const dashGroup = new THREE.Group();
    const dashMesh = new THREE.Mesh(dashGeo, [
      new THREE.MeshPhysicalMaterial({
        map: dashTex,
        transparent: true,
        opacity: 0.96,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 0.95,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xefe9dd,
        transparent: true,
        opacity: 0.72,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1.0,
      }),
    ]);
    dashMesh.renderOrder = 2;
    dashGroup.add(dashMesh);
    registerEntry(dashGroup, {
      side: 'left',
      offsetX: -0.1,
      offsetY: 0.08,
      offsetZ: 0.0,
      baseRot: [0.06, 1.05, -0.06],
      floatSpeed: 0.55,
      floatAmp: 0.05,
      phase: 0.2,
    });

    // 2. Glassmorphic Dark Code Window — adjust `baseRot: [x, y, z]` to tilt
    const codeTex = createCodeWindowTexture(maxAniso);
    const codeGeo = createRoundedSlabGeometry(1.28, 0.84, 0.032, 0.085);
    const codeGroup = new THREE.Group();
    const codeMesh = new THREE.Mesh(codeGeo, [
      new THREE.MeshPhysicalMaterial({
        map: codeTex,
        transparent: true,
        opacity: 0.9,
        roughness: 0.16,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        envMapIntensity: 0.9,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x262422,
        transparent: true,
        opacity: 0.8,
        roughness: 0.22,
        metalness: 0.25,
        clearcoat: 1.0,
      }),
    ]);
    codeMesh.renderOrder = 3;
    codeGroup.add(codeMesh);
    registerEntry(codeGroup, {
      side: 'left',
      offsetX: 0.36,
      offsetY: -0.58,
      offsetZ: 0.55,
      baseRot: [0.06, 1.05, -0.04],
      floatSpeed: 0.68,
      floatAmp: 0.06,
      phase: 1.4,
    });

    const orangeCubeGroup = new THREE.Group();
    const orangeCubeMesh = new THREE.Mesh(
      createRoundedSlabGeometry(0.24, 0.24, 0.24, 0.035),
      orangeMat
    );
    orangeCubeMesh.renderOrder = 2;
    orangeCubeGroup.add(orangeCubeMesh);
    registerEntry(orangeCubeGroup, {
      side: 'left',
      offsetX: 0.42,
      offsetY: 1.18,
      offsetZ: 0.45,
      baseRot: [0.55, 0.72, 0.25],
      floatSpeed: 0.78,
      floatAmp: 0.07,
      phase: 2.1,
    });

    const leftSilverCubeGroup = new THREE.Group();
    const leftSilverCubeMesh = new THREE.Mesh(
      createRoundedSlabGeometry(0.16, 0.16, 0.16, 0.025),
      silverMetalMat
    );
    leftSilverCubeMesh.renderOrder = 2;
    leftSilverCubeGroup.add(leftSilverCubeMesh);
    registerEntry(leftSilverCubeGroup, {
      side: 'left',
      offsetX: -1.18,
      offsetY: -0.62,
      offsetZ: 0.35,
      baseRot: [0.42, -0.65, 0.3],
      floatSpeed: 0.85,
      floatAmp: 0.065,
      phase: 3.1,
    });

    // --- RIGHT: HARDWARE ENGINEERING CLUSTER ---
    const rightOrbitGroup = new THREE.Group();
    const rightOrbitMesh = new THREE.Mesh(orbitGeo, ringMat);
    rightOrbitMesh.renderOrder = 0;
    rightOrbitGroup.add(rightOrbitMesh);
    registerEntry(rightOrbitGroup, {
      side: 'right',
      offsetX: 0.3,
      offsetY: -0.1,
      offsetZ: -0.35,
      baseRot: [1.22, -0.28, 0.4],
      floatSpeed: 0.45,
      floatAmp: 0.035,
      phase: 1.1,
    });

    // Soft orange glow in front of the ring, behind the hardware cards
    const espGlowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: espGlowTex,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
    );
    espGlowMesh.renderOrder = 1;
    const espGlowGroup = new THREE.Group();
    espGlowGroup.add(espGlowMesh);
    registerEntry(espGlowGroup, {
      side: 'right',
      offsetX: 0.0,
      offsetY: -0.05,
      offsetZ: -0.15,
      baseRot: [0, 0, 0],
      floatSpeed: 0.55,
      floatAmp: 0.05,
      phase: 0.4,
      lockRotation: true,
    });

    // 1. Glassmorphic Light Hardware Schematic Card (mirrors left Dashboard card)
    const hwSchematicTex = createHardwareSchematicTexture(maxAniso);
    const hwSchematicGroup = new THREE.Group();
    const hwSchematicMesh = new THREE.Mesh(dashGeo, [
      new THREE.MeshPhysicalMaterial({
        map: hwSchematicTex,
        transparent: true,
        opacity: 0.96,
        roughness: 0.14,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 0.95,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0xefe9dd,
        transparent: true,
        opacity: 0.72,
        roughness: 0.18,
        metalness: 0.15,
        clearcoat: 1.0,
      }),
    ]);
    hwSchematicMesh.renderOrder = 2;
    hwSchematicGroup.add(hwSchematicMesh);
    registerEntry(hwSchematicGroup, {
      side: 'right',
      offsetX: 0.1,
      offsetY: 0.08,
      offsetZ: 0.0,
      baseRot: [0.06, -1, 0.06],
      floatSpeed: 0.55,
      floatAmp: 0.05,
      phase: 0.4,
    });

    // 2. Glassmorphic Dark Edge Telemetry Card (mirrors left Code card)
    const hwTelemetryTex = createEdgeTelemetryTexture(maxAniso);
    const hwTelemetryGroup = new THREE.Group();
    const hwTelemetryMesh = new THREE.Mesh(codeGeo, [
      new THREE.MeshPhysicalMaterial({
        map: hwTelemetryTex,
        transparent: true,
        opacity: 0.9,
        roughness: 0.16,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        envMapIntensity: 0.9,
      }),
      new THREE.MeshPhysicalMaterial({
        color: 0x262422,
        transparent: true,
        opacity: 0.8,
        roughness: 0.22,
        metalness: 0.25,
        clearcoat: 1.0,
      }),
    ]);
    hwTelemetryMesh.renderOrder = 3;
    hwTelemetryGroup.add(hwTelemetryMesh);
    registerEntry(hwTelemetryGroup, {
      side: 'right',
      offsetX: -0.36,
      offsetY: -0.58,
      offsetZ: 0.55,
      baseRot: [0.06, -1, 0.04],
      floatSpeed: 0.68,
      floatAmp: 0.06,
      phase: 1.9,
    });

    const rightSilverCubeGroup = new THREE.Group();
    const rightSilverCubeMesh = new THREE.Mesh(
      createRoundedSlabGeometry(0.22, 0.22, 0.22, 0.03),
      silverMetalMat
    );
    rightSilverCubeMesh.renderOrder = 2;
    rightSilverCubeGroup.add(rightSilverCubeMesh);
    registerEntry(rightSilverCubeGroup, {
      side: 'right',
      offsetX: -0.58,
      offsetY: 1.18,
      offsetZ: 0.55,
      baseRot: [0.45, 0.62, -0.22],
      floatSpeed: 0.76,
      floatAmp: 0.07,
      phase: 2.7,
    });

    const normalizeAndRegister = (
      rawModel: THREE.Object3D,
      targetSize: number,
      opts: Omit<FloatingEntry, 'group' | 'basePos'>
    ) => {
      const box = new THREE.Box3().setFromObject(rawModel);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z) || 1;
      const scale = targetSize / maxDim;

      rawModel.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            if ('envMapIntensity' in m) {
              m.envMapIntensity = 0.75;
            }
            for (const key of [
              'map',
              'normalMap',
              'roughnessMap',
              'metalnessMap',
              'emissiveMap',
              'aoMap',
            ]) {
              const tex = (m as unknown as Record<string, unknown>)[key];
              if (tex instanceof THREE.Texture) {
                tex.anisotropy = maxAniso;
                tex.needsUpdate = true;
              }
            }
            m.needsUpdate = true;
          }
        }
      });

      rawModel.position.sub(center);
      const group = new THREE.Group();
      const scaler = new THREE.Group();
      scaler.scale.setScalar(scale);
      scaler.add(rawModel);
      group.add(scaler);
      registerEntry(group, opts);
    };

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(
      'https://www.gstatic.com/draco/versioned/decoders/1.5.7/'
    );
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const doneBearingTask = registerLoadingTask('hero-bearing-model');

    // Load 608ZZ Bearing
    gltfLoader.load(
      'models/bearing_608z__608zz.glb',
      (gltf) => {
        if (disposed) {
          doneBearingTask();
          return;
        }
        normalizeAndRegister(gltf.scene, 0.56, {
          side: 'right',
          offsetX: 0.92,
          offsetY: -0.95,
          offsetZ: 0.45,
          baseRot: [0.75, -0.55, 0.2],
          floatSpeed: 0.68,
          floatAmp: 0.06,
          phase: 2.9,
        });
        updatePositions(
          container.getBoundingClientRect().width,
          container.getBoundingClientRect().height
        );
        setReady(true);
        requestAnimationFrame(() => doneBearingTask());
      },
      undefined,
      () => {
        doneBearingTask();
      }
    );

    const updatePositions = (width: number, height: number) => {
      const aspect = width / Math.max(1, height);
      const visibleH =
        2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
      const visibleW = visibleH * aspect;
      const sideAnchorX = Math.max(3.3, Math.min(4.6, visibleW * 0.345));
      const clusterOffsetY = -0.48;

      for (const item of entries) {
        const dir = item.side === 'left' ? -1 : 1;
        item.basePos.set(
          dir * sideAnchorX + item.offsetX,
          item.offsetY + clusterOffsetY,
          item.offsetZ
        );
      }
      for (const s of shadows) {
        const dir = s.side === 'left' ? -1 : 1;
        s.mesh.position.x = dir * sideAnchorX;
        s.mesh.position.y = -1.75 + clusterOffsetY;
      }
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updatePositions(w, h);
    };

    resize();
    setReady(true);
    window.addEventListener('resize', resize);

    let revealStartTime: number | null =
      (window as unknown as { __ldoiRevealed?: boolean }).__ldoiRevealed ||
      prefersReducedMotion
        ? performance.now()
        : null;

    const onSiteRevealed = () => {
      if (revealStartTime === null) {
        revealStartTime = performance.now() + 180;
      }
    };
    window.addEventListener('ldoi:site-revealed', onSiteRevealed, { once: true });

    let smoothScrollY = window.scrollY || 0;
    const clock = new THREE.Clock();

    const animate = () => {
      if (disposed) return;
      const t = clock.getElapsedTime();
      const now = performance.now();

      const targetScrollY = window.scrollY || 0;
      smoothScrollY += (targetScrollY - smoothScrollY) * 0.12;
      const scrollFactor = prefersReducedMotion ? 0 : smoothScrollY * 0.0028;

      entries.forEach((item, idx) => {
        const { group, basePos } = item;

        let entranceScale = 1;
        let entranceY = 0;
        if (!prefersReducedMotion) {
          if (revealStartTime === null) {
            entranceScale = 0.88;
            entranceY = -4.2;
          } else {
            const localT = Math.max(
              0,
              Math.min(1, (now - revealStartTime - idx * 60) / 950)
            );
            const ease = 1 - Math.pow(1 - localT, 4);
            entranceScale = 0.88 + 0.12 * ease;
            entranceY = (1 - ease) * -4.2;
          }
        }

        const floatY = prefersReducedMotion
          ? 0
          : Math.sin(t * item.floatSpeed + item.phase) * item.floatAmp;
        const microTilt =
          prefersReducedMotion || item.lockRotation
            ? 0
            : Math.cos(t * item.floatSpeed * 0.8 + item.phase) * 0.02;

        const depthParallax = 1 + item.offsetZ * 0.25;
        group.scale.setScalar(entranceScale);
        group.position.set(
          basePos.x,
          basePos.y + floatY + entranceY + scrollFactor * depthParallax,
          basePos.z
        );

        group.rotation.set(
          item.baseRot[0] + microTilt,
          item.baseRot[1],
          item.baseRot[2] + microTilt * 0.4
        );
      });

      for (const s of shadows) {
        s.mesh.position.y = -1.75 - 0.48 + scrollFactor;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      doneBearingTask();
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('ldoi:site-revealed', onSiteRevealed);
      dracoLoader.dispose();
      envTarget.dispose();
      pmrem.dispose();
      shadowTex.dispose();
      dashTex.dispose();
      codeTex.dispose();
      hwSchematicTex.dispose();
      hwTelemetryTex.dispose();
      espGlowTex.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material)
            ? obj.material
            : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            for (const key of Object.keys(m)) {
              const val = (m as unknown as Record<string, unknown>)[key];
              if (val instanceof THREE.Texture) {
                val.dispose();
              }
            }
            m.dispose();
          }
        }
      });

      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[5] hidden lg:block transition-opacity duration-700 ${
        ready ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
};
