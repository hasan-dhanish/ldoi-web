import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

export interface CurvedCarouselItem {
  id: string;
  title: string;
  category: string;
  metric: string;
  metricLabel: string;
  iconType: 'school' | 'restaurant' | 'cafe' | 'hardware' | 'bell' | 'layers';
  visual: 'bars' | 'spark' | 'ring' | 'nodes' | 'timeline' | 'pulse';
  isSchoolErp?: boolean;
}

interface CurvedCardCarouselProps {
  items: CurvedCarouselItem[];
  onOpenSchoolErp?: () => void;
}

const RIBBON_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec2 aUv;
  attribute vec3 aNormal;

  uniform mat4 uModelView;
  uniform mat4 uProjection;

  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    vec4 posView = uModelView * vec4(aPosition, 1.0);
    vNormalView = normalize((uModelView * vec4(aNormal, 0.0)).xyz);
    vUv = aUv;
    gl_Position = uProjection * posView;
  }
`;

const RIBBON_FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uTexture;
  uniform float uAlpha;

  varying vec2 vUv;
  varying vec3 vNormalView;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    if (tex.a <= 0.004) discard;

    // Softly fade text near the left/right cylinder silhouette so it wraps smoothly
    float edgeFade = smoothstep(0.02, 0.26, abs(vNormalView.z));
    float finalAlpha = tex.a * uAlpha * edgeFade;
    if (finalAlpha <= 0.004) discard;

    gl_FragColor = vec4(tex.rgb * finalAlpha, finalAlpha);
  }
`;

const TABLET_VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  attribute vec2 aUv;

  uniform mat4 uModelView;
  uniform mat4 uProjection;

  varying vec3 vNormalView;
  varying vec3 vPosView;
  varying vec3 vNormalLocal;
  varying vec3 vLocalPos;
  varying vec2 vUv;

  void main() {
    vec4 posView = uModelView * vec4(aPosition, 1.0);
    vPosView = posView.xyz;
    vNormalView = normalize((uModelView * vec4(aNormal, 0.0)).xyz);
    vNormalLocal = aNormal;
    vLocalPos = aPosition;
    vUv = aUv;
    gl_Position = uProjection * posView;
  }
`;

const TABLET_FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uScreenTex;
  uniform vec2 uTabletHalfSize;
  uniform vec2 uScreenHalfSize;

  varying vec3 vNormalView;
  varying vec3 vPosView;
  varying vec3 vNormalLocal;
  varying vec3 vLocalPos;
  varying vec2 vUv;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(-vPosView);

    // Studio key light (upper-left) + warm orange rim light (right)
    vec3 L1 = normalize(vec3(-0.55, 0.8, 0.65));
    vec3 L2 = normalize(vec3(0.85, -0.25, 0.5));

    float diff1 = max(dot(N, L1), 0.0);
    float diff2 = max(dot(N, L2), 0.0);

    vec3 H1 = normalize(L1 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 48.0);
    vec3 H2 = normalize(L2 + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 32.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Space-black anodized aluminum chassis
    vec3 metalBase = vec3(0.088, 0.085, 0.082);
    vec3 metalKey = vec3(0.96, 0.95, 0.92) * diff1 * 0.16;
    vec3 metalRim = vec3(0.949, 0.392, 0.133) * (diff2 * 0.24 + fresnel * 0.36);
    vec3 metalSpec = vec3(1.0, 0.98, 0.95) * spec1 * 0.42 + vec3(0.949, 0.392, 0.133) * spec2 * 0.28;
    vec3 metalCol = metalBase + metalKey + metalRim + metalSpec;

    if (vNormalLocal.z > 0.5) {
      vec2 p = vLocalPos.xy;
      float dScreen = sdRoundedBox(p, uScreenHalfSize, 0.042);
      float screenMask = 1.0 - smoothstep(-0.0025, 0.0025, dScreen);

      // Subtle dark glass bezel around screen
      vec3 bezelCol = mix(metalCol, vec3(0.045, 0.044, 0.042), 0.72);

      // Front camera lens dot centered in top bezel
      float camDist = length(p - vec2(0.0, (uTabletHalfSize.y + uScreenHalfSize.y) * 0.5));
      float camRing = 1.0 - smoothstep(0.008, 0.011, camDist);
      float camCore = 1.0 - smoothstep(0.004, 0.006, camDist);
      bezelCol = mix(bezelCol, vec3(0.18, 0.19, 0.22), camRing * 0.7);
      bezelCol = mix(bezelCol, vec3(0.02, 0.03, 0.05), camCore);

      // Map screen UVs cleanly to [0, 1] inside the inner screen area (uniform 2x region in 2048x2048 texture)
      vec2 screenUv = (p / (uScreenHalfSize * 2.0)) + 0.5;
      vec2 texUv = vec2(screenUv.x, mix(1.0 - 1420.0 / 2048.0, 1.0, screenUv.y));
      vec3 screenCol = texture2D(uScreenTex, clamp(texUv, 0.001, 0.999)).rgb;

      // Subtle laminated glass sheen & specular reflection across screen
      float glassSheen = clamp((screenUv.y * 0.6 + (1.0 - screenUv.x) * 0.4 - 0.25) * 0.08, 0.0, 0.08);
      vec3 finalFront = mix(bezelCol, screenCol + vec3(glassSheen + spec1 * 0.12), screenMask);

      // Crisp inner bezel hairline
      float innerRim = (1.0 - smoothstep(0.0, 0.004, abs(dScreen))) * 0.18;
      finalFront += vec3(0.95, 0.93, 0.90) * innerRim;

      // Smooth outer edge anti-aliasing
      float dOuter = sdRoundedBox(p, uTabletHalfSize, 0.085);
      float outerAlpha = 1.0 - smoothstep(-0.004, 0.004, dOuter);
      gl_FragColor = vec4(finalFront * outerAlpha, outerAlpha);
    } else {
      gl_FragColor = vec4(metalCol, 1.0);
    }
  }
`;

function createTabletGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius: number,
  segsPerCorner: number
) {
  const hw = width / 2;
  const hh = height / 2;
  const hd = depth / 2;
  const r = Math.min(cornerRadius, hw * 0.9, hh * 0.9);

  // Build rounded-rectangle perimeter points counter-clockwise
  const corners = [
    { cx: hw - r, cy: hh - r, start: 0 },
    { cx: -hw + r, cy: hh - r, start: Math.PI * 0.5 },
    { cx: -hw + r, cy: -hh + r, start: Math.PI },
    { cx: hw - r, cy: -hh + r, start: Math.PI * 1.5 },
  ];

  const ring: Array<{ x: number; y: number; nx: number; ny: number }> = [];
  for (const c of corners) {
    for (let i = 0; i <= segsPerCorner; i++) {
      const a = c.start + (i / segsPerCorner) * (Math.PI * 0.5);
      const nx = Math.cos(a);
      const ny = Math.sin(a);
      ring.push({ x: c.cx + r * nx, y: c.cy + r * ny, nx, ny });
    }
  }

  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const addVert = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    uvs.push(x / width + 0.5, y / height + 0.5);
    return positions.length / 3 - 1;
  };

  // Front face (+hd)
  const frontCenter = addVert(0, 0, hd, 0, 0, 1);
  const frontRing = ring.map((p) => addVert(p.x, p.y, hd, 0, 0, 1));
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    indices.push(frontCenter, frontRing[i], frontRing[next]);
  }

  // Back face (-hd)
  const backCenter = addVert(0, 0, -hd, 0, 0, -1);
  const backRing = ring.map((p) => addVert(p.x, p.y, -hd, 0, 0, -1));
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    indices.push(backCenter, backRing[next], backRing[i]);
  }

  // Side rim
  for (let i = 0; i < ring.length; i++) {
    const next = (i + 1) % ring.length;
    const p0 = ring[i];
    const p1 = ring[next];
    const f0 = addVert(p0.x, p0.y, hd, p0.nx, p0.ny, 0);
    const b0 = addVert(p0.x, p0.y, -hd, p0.nx, p0.ny, 0);
    const f1 = addVert(p1.x, p1.y, hd, p1.nx, p1.ny, 0);
    const b1 = addVert(p1.x, p1.y, -hd, p1.nx, p1.ny, 0);
    indices.push(f0, b0, f1);
    indices.push(f1, b0, b1);
  }

  return {
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    indices: new Uint16Array(indices),
  };
}

function applyAnisotropy(gl: WebGLRenderingContext) {
  const ext =
    gl.getExtension('EXT_texture_filter_anisotropic') ||
    gl.getExtension('WEBKIT_EXT_TEXTURE_FILTER_ANISOTROPIC') ||
    gl.getExtension('MOZ_EXT_TEXTURE_FILTER_ANISOTROPIC');
  if (ext) {
    const maxAniso = gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4;
    gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
  }
}

function createPosTabletTexture(gl: WebGLRenderingContext): WebGLTexture | null {
  const TEX_W = 2048;
  const TEX_H = 2048;
  const W = 1024;
  const H = 710;
  const canvas = document.createElement('canvas');
  canvas.width = TEX_W;
  canvas.height = TEX_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.save();
  ctx.scale(2, 2);

  // Warm cream light-mode background matching page aesthetic
  ctx.fillStyle = '#F6F2EA';
  ctx.fillRect(0, 0, W, H);

  // Subtle top bar
  ctx.fillStyle = '#EFE9DD';
  ctx.fillRect(0, 0, W, 68);
  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  ctx.fillRect(0, 67, W, 1.5);

  // LDOI POS badge
  ctx.fillStyle = '#181716';
  drawRoundedRect(ctx, 28, 16, 36, 36, 10);
  ctx.fill();
  ctx.strokeStyle = '#F26422';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 37, 25, 18, 18, 5);
  ctx.stroke();

  ctx.fillStyle = '#181716';
  ctx.font = '700 20px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('LDOI POS', 76, 34);

  // Live Kitchen Sync pill
  ctx.fillStyle = 'rgba(242, 100, 34, 0.14)';
  drawRoundedRect(ctx, 206, 17, 232, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#F26422';
  ctx.beginPath();
  ctx.arc(225, 34, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '700 15px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Kitchen Sync · 0.4s Live', 238, 34);

  // Right status info in top bar
  ctx.fillStyle = 'rgba(24, 23, 22, 0.65)';
  ctx.font = '600 16px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Main Dining · 21:39', W - 28, 34);
  ctx.textAlign = 'left';

  // Left Panel: Table Map
  const leftW = 602;
  ctx.fillStyle = '#181716';
  ctx.font = '700 24px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Floor & Table Map', 28, 106);

  // Filter pills
  const pills = [
    { label: 'All (12)', active: true, x: 400, w: 88 },
    { label: 'Active (7)', active: false, x: 496, w: 96 },
  ];
  for (const p of pills) {
    ctx.fillStyle = p.active ? '#181716' : '#EFE9DD';
    drawRoundedRect(ctx, p.x, 89, p.w, 34, 17);
    ctx.fill();
    ctx.fillStyle = p.active ? '#F6F2EA' : '#3F3A34';
    ctx.font = '600 15px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, p.x + p.w / 2, 106);
  }
  ctx.textAlign = 'left';

  // 3x2 Table Grid
  const tables = [
    { id: 'T-01', guests: '2 Guests', total: 'Open', status: 'Available', active: false, highlight: false },
    { id: 'T-02', guests: '4 Guests', total: '$84.50', status: 'Firing · KDS', active: true, highlight: true },
    { id: 'T-03', guests: '2 Guests', total: 'Open', status: 'Available', active: false, highlight: false },
    { id: 'T-04', guests: '2 Guests', total: '$42.00', status: 'Ready', active: true, highlight: false },
    { id: 'T-05', guests: '6 Guests', total: '$156.20', status: 'Seated', active: true, highlight: false },
    { id: 'T-06', guests: '4 Guests', total: '$61.80', status: 'Served', active: true, highlight: false },
  ];

  const cardW = 176;
  const cardH = 178;
  const gap = 16;
  const startX = 28;
  const startY = 142;

  tables.forEach((t, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = startX + col * (cardW + gap);
    const y = startY + row * (cardH + gap);

    ctx.fillStyle = t.highlight ? '#FFFFFF' : t.active ? '#FAF7F1' : '#EFE9DD';
    drawRoundedRect(ctx, x, y, cardW, cardH, 18);
    ctx.fill();

    ctx.strokeStyle = t.highlight
      ? '#F26422'
      : t.active
        ? 'rgba(24, 23, 22, 0.14)'
        : 'rgba(24, 23, 22, 0.06)';
    ctx.lineWidth = t.highlight ? 2.5 : 1.5;
    drawRoundedRect(ctx, x, y, cardW, cardH, 18);
    ctx.stroke();

    // Table ID
    ctx.fillStyle = '#181716';
    ctx.font = '700 22px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(t.id, x + 18, y + 34);

    // Status pill
    ctx.fillStyle = t.highlight
      ? 'rgba(242, 100, 34, 0.14)'
      : t.active
        ? 'rgba(24, 23, 22, 0.07)'
        : 'rgba(24, 23, 22, 0.05)';
    drawRoundedRect(ctx, x + 18, y + 54, 96, 24, 12);
    ctx.fill();
    ctx.fillStyle = t.highlight ? '#F26422' : '#3F3A34';
    ctx.font = '600 12px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(t.status, x + 28, y + 66);

    // Guests & Total
    ctx.fillStyle = 'rgba(24, 23, 22, 0.55)';
    ctx.font = '500 13px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(t.guests, x + 18, y + 118);

    ctx.fillStyle = t.active ? '#181716' : 'rgba(24, 23, 22, 0.35)';
    ctx.font = '700 20px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(t.total, x + 18, y + 146);
  });

  // Bottom Kitchen Sync Ticket Bar
  ctx.fillStyle = '#181716';
  drawRoundedRect(ctx, 28, 534, leftW - 38, 144, 20);
  ctx.fill();

  ctx.fillStyle = '#F26422';
  ctx.font = '700 12px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('LIVE KDS QUEUE · 0.4s EDGE SYNC', 50, 566);

  ctx.fillStyle = '#F6F2EA';
  ctx.font = '700 20px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('#1042 · Wood-Fired Margherita ×2, Calamari ×2', 50, 602);

  // Progress bar
  ctx.fillStyle = 'rgba(246, 242, 234, 0.14)';
  drawRoundedRect(ctx, 50, 632, leftW - 82, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#F26422';
  drawRoundedRect(ctx, 50, 632, (leftW - 82) * 0.72, 10, 5);
  ctx.fill();

  // Right Panel: Order Summary
  const rx = 620;
  const rw = W - rx - 28;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, rx, 92, rw, H - 124, 22);
  ctx.fill();
  ctx.strokeStyle = 'rgba(24, 23, 22, 0.1)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, rx, 92, rw, H - 124, 22);
  ctx.stroke();

  ctx.fillStyle = '#F26422';
  ctx.font = '700 12px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('ACTIVE TICKET', rx + 24, 126);

  ctx.fillStyle = '#181716';
  ctx.font = '700 22px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Order #1042 · T-02', rx + 24, 156);

  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  ctx.fillRect(rx + 24, 182, rw - 48, 1.5);

  const orderItems = [
    { qty: '2×', name: 'Truffle Margherita', price: '$36.00' },
    { qty: '2×', name: 'Crispy Calamari', price: '$28.00' },
    { qty: '1×', name: 'Espresso Tonic', price: '$12.50' },
    { qty: '1×', name: 'Classic Tiramisu', price: '$8.00' },
  ];

  orderItems.forEach((item, idx) => {
    const iy = 218 + idx * 54;
    ctx.fillStyle = 'rgba(242, 100, 34, 0.12)';
    drawRoundedRect(ctx, rx + 24, iy - 16, 36, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#F26422';
    ctx.font = '700 14px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.qty, rx + 42, iy);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#181716';
    ctx.font = '600 16px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(item.name, rx + 72, iy);

    ctx.textAlign = 'right';
    ctx.font = '700 16px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.fillText(item.price, rx + rw - 24, iy);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = 'rgba(24, 23, 22, 0.08)';
  ctx.fillRect(rx + 24, 438, rw - 48, 1.5);

  ctx.fillStyle = 'rgba(24, 23, 22, 0.55)';
  ctx.font = '500 15px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Subtotal', rx + 24, 470);
  ctx.textAlign = 'right';
  ctx.fillText('$77.50', rx + rw - 24, 470);
  ctx.textAlign = 'left';

  ctx.fillStyle = '#181716';
  ctx.font = '700 22px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Total', rx + 24, 512);
  ctx.textAlign = 'right';
  ctx.fillText('$84.50', rx + rw - 24, 512);
  ctx.textAlign = 'left';

  // Send to Kitchen CTA
  ctx.fillStyle = '#F26422';
  drawRoundedRect(ctx, rx + 24, 552, rw - 48, 52, 14);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 16px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Send to Kitchen', rx + rw / 2, 578);

  // Split Bill secondary button
  ctx.fillStyle = '#EFE9DD';
  drawRoundedRect(ctx, rx + 24, 616, rw - 48, 42, 12);
  ctx.fill();
  ctx.fillStyle = '#181716';
  ctx.font = '600 14px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText('Split Bill · Card / Cash', rx + rw / 2, 637);
  ctx.textAlign = 'left';
  ctx.restore();

  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  applyAnisotropy(gl);
  return texture;
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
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

function createTextRibbonTexture(
  gl: WebGLRenderingContext,
  items: CurvedCarouselItem[]
): WebGLTexture | null {
  const W = 4096;
  const H = 128;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, W, H);

  const phrase = items.map((item) => item.title).join('  •  ') + '  •  ';
  ctx.font = '700 64px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  const measuredW = ctx.measureText(phrase).width || W;

  ctx.save();
  ctx.scale(W / measuredW, 1);
  ctx.fillStyle = '#F26422';
  ctx.font = '700 64px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(phrase, 0, H / 2);
  ctx.restore();

  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.generateMipmap(gl.TEXTURE_2D);
  applyAnisotropy(gl);
  return texture;
}

// Matrix math helpers (column-major Float32Array for WebGL)
function mat4Perspective(fovRad: number, aspect: number, near: number, far: number): Float32Array {
  const f = 1.0 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function mat4Multiply(a: Float32Array, b: Float32Array): Float32Array {
  const out = new Float32Array(16);
  for (let i = 0; i < 4; i++) {
    const ai0 = a[i], ai1 = a[i + 4], ai2 = a[i + 8], ai3 = a[i + 12];
    out[i] = ai0 * b[0] + ai1 * b[1] + ai2 * b[2] + ai3 * b[3];
    out[i + 4] = ai0 * b[4] + ai1 * b[5] + ai2 * b[6] + ai3 * b[7];
    out[i + 8] = ai0 * b[8] + ai1 * b[9] + ai2 * b[10] + ai3 * b[11];
    out[i + 12] = ai0 * b[12] + ai1 * b[13] + ai2 * b[14] + ai3 * b[15];
  }
  return out;
}

function mat4Translate(x: number, y: number, z: number): Float32Array {
  return new Float32Array([
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    x, y, z, 1,
  ]);
}

function mat4RotateX(rad: number): Float32Array {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float32Array([
    1, 0, 0, 0,
    0, c, s, 0,
    0, -s, c, 0,
    0, 0, 0, 1,
  ]);
}

function mat4RotateY(rad: number): Float32Array {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float32Array([
    c, 0, -s, 0,
    0, 1, 0, 0,
    s, 0, c, 0,
    0, 0, 0, 1,
  ]);
}

function mat4RotateZ(rad: number): Float32Array {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float32Array([
    c, s, 0, 0,
    -s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1,
  ]);
}

export const CurvedCardCarousel: React.FC<CurvedCardCarouselProps> = ({
  items,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    // 1. Compile Orange Text Ribbon Carousel program
    const ribbonVs = compileShader(gl, gl.VERTEX_SHADER, RIBBON_VERTEX_SHADER);
    const ribbonFs = compileShader(gl, gl.FRAGMENT_SHADER, RIBBON_FRAGMENT_SHADER);
    if (!ribbonVs || !ribbonFs) return;

    const ribbonProgram = gl.createProgram();
    if (!ribbonProgram) return;
    gl.attachShader(ribbonProgram, ribbonVs);
    gl.attachShader(ribbonProgram, ribbonFs);
    gl.linkProgram(ribbonProgram);
    if (!gl.getProgramParameter(ribbonProgram, gl.LINK_STATUS)) return;

    // Build smooth full 360-degree cylinder for continuous orange text carousel
    const ringRadius = 1.48;
    const bandHeight = 0.145;
    const segs = 128;

    const rPositions: number[] = [];
    const rUvs: number[] = [];
    const rNormals: number[] = [];
    const rIndices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const frac = i / segs;
      const theta = frac * Math.PI * 2;
      const x = ringRadius * Math.sin(theta);
      const z = ringRadius * Math.cos(theta);
      const nx = Math.sin(theta);
      const nz = Math.cos(theta);
      const u = frac * 2.0;

      // Top vertex (v = 1)
      rPositions.push(x, bandHeight / 2, z);
      rUvs.push(u, 1);
      rNormals.push(nx, 0, nz);

      // Bottom vertex (v = 0)
      rPositions.push(x, -bandHeight / 2, z);
      rUvs.push(u, 0);
      rNormals.push(nx, 0, nz);
    }

    for (let i = 0; i < segs; i++) {
      const topLeft = i * 2;
      const bottomLeft = i * 2 + 1;
      const topRight = (i + 1) * 2;
      const bottomRight = (i + 1) * 2 + 1;
      rIndices.push(topLeft, bottomLeft, topRight);
      rIndices.push(topRight, bottomLeft, bottomRight);
    }

    const rPosBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rPositions), gl.STATIC_DRAW);

    const rUvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rUvs), gl.STATIC_DRAW);

    const rNormBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, rNormBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rNormals), gl.STATIC_DRAW);

    const rIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(rIndices), gl.STATIC_DRAW);

    const ribbonAPos = gl.getAttribLocation(ribbonProgram, 'aPosition');
    const ribbonAUv = gl.getAttribLocation(ribbonProgram, 'aUv');
    const ribbonANorm = gl.getAttribLocation(ribbonProgram, 'aNormal');
    const ribbonUMV = gl.getUniformLocation(ribbonProgram, 'uModelView');
    const ribbonUProj = gl.getUniformLocation(ribbonProgram, 'uProjection');
    const ribbonUTex = gl.getUniformLocation(ribbonProgram, 'uTexture');
    const ribbonUAlpha = gl.getUniformLocation(ribbonProgram, 'uAlpha');

    const ribbonTex = createTextRibbonTexture(gl, items);

    // 2. Compile 3D Floating POS Tablet program + buffers + high-res mipmapped texture
    const tabletVs = compileShader(gl, gl.VERTEX_SHADER, TABLET_VERTEX_SHADER);
    const tabletFs = compileShader(gl, gl.FRAGMENT_SHADER, TABLET_FRAGMENT_SHADER);
    if (!tabletVs || !tabletFs) return;

    const tabletProgram = gl.createProgram();
    if (!tabletProgram) return;
    gl.attachShader(tabletProgram, tabletVs);
    gl.attachShader(tabletProgram, tabletFs);
    gl.linkProgram(tabletProgram);
    if (!gl.getProgramParameter(tabletProgram, gl.LINK_STATUS)) return;

    const tabletW = 1.88;
    const tabletH = 1.30;
    const tabletD = 0.064;
    const tabletGeo = createTabletGeometry(tabletW, tabletH, tabletD, 0.085, 12);

    const tabletPosBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tabletPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, tabletGeo.positions, gl.STATIC_DRAW);

    const tabletNormBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tabletNormBuf);
    gl.bufferData(gl.ARRAY_BUFFER, tabletGeo.normals, gl.STATIC_DRAW);

    const tabletUvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tabletUvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, tabletGeo.uvs, gl.STATIC_DRAW);

    const tabletIdxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tabletIdxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tabletGeo.indices, gl.STATIC_DRAW);

    const tabletScreenTex = createPosTabletTexture(gl);
    const tabletAPos = gl.getAttribLocation(tabletProgram, 'aPosition');
    const tabletANorm = gl.getAttribLocation(tabletProgram, 'aNormal');
    const tabletAUv = gl.getAttribLocation(tabletProgram, 'aUv');
    const tabletUMV = gl.getUniformLocation(tabletProgram, 'uModelView');
    const tabletUProj = gl.getUniformLocation(tabletProgram, 'uProjection');
    const tabletUScreenTex = gl.getUniformLocation(tabletProgram, 'uScreenTex');
    const tabletUHalfSize = gl.getUniformLocation(tabletProgram, 'uTabletHalfSize');
    const tabletUScreenHalfSize = gl.getUniformLocation(tabletProgram, 'uScreenHalfSize');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();
    window.addEventListener('resize', resize);

    let ringAngle = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const viewMatrix = mat4Translate(0, 0, -4.85);

    // Tablet tilt vs. inverted-angle text carousel tilt
    const tabletTiltMatrix = mat4Multiply(
      mat4RotateZ((6 * Math.PI) / 180),
      mat4RotateX((7 * Math.PI) / 180)
    );
    const ringTiltMatrix = mat4Multiply(
      mat4RotateZ((-8 * Math.PI) / 180),
      mat4RotateX((-9 * Math.PI) / 180)
    );

    const drawRibbonPass = (
      ribbonMv: Float32Array,
      proj: Float32Array,
      cullFace: number,
      alpha: number
    ) => {
      gl.useProgram(ribbonProgram);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE);
      gl.cullFace(cullFace);

      gl.bindBuffer(gl.ARRAY_BUFFER, rPosBuf);
      gl.enableVertexAttribArray(ribbonAPos);
      gl.vertexAttribPointer(ribbonAPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, rUvBuf);
      gl.enableVertexAttribArray(ribbonAUv);
      gl.vertexAttribPointer(ribbonAUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, rNormBuf);
      gl.enableVertexAttribArray(ribbonANorm);
      gl.vertexAttribPointer(ribbonANorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, rIdxBuf);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, ribbonTex);
      gl.uniform1i(ribbonUTex, 0);
      gl.uniform1f(ribbonUAlpha, alpha);
      gl.uniformMatrix4fv(ribbonUMV, false, ribbonMv);
      gl.uniformMatrix4fv(ribbonUProj, false, proj);
      gl.drawElements(gl.TRIANGLES, rIndices.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.CULL_FACE);
    };

    const drawTablet = (tabletMv: Float32Array, proj: Float32Array) => {
      gl.useProgram(tabletProgram);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);

      gl.bindBuffer(gl.ARRAY_BUFFER, tabletPosBuf);
      gl.enableVertexAttribArray(tabletAPos);
      gl.vertexAttribPointer(tabletAPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, tabletNormBuf);
      gl.enableVertexAttribArray(tabletANorm);
      gl.vertexAttribPointer(tabletANorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, tabletUvBuf);
      gl.enableVertexAttribArray(tabletAUv);
      gl.vertexAttribPointer(tabletAUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, tabletIdxBuf);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tabletScreenTex);
      gl.uniform1i(tabletUScreenTex, 0);
      gl.uniform2f(tabletUHalfSize, tabletW / 2, tabletH / 2);
      gl.uniform2f(tabletUScreenHalfSize, tabletW / 2 - 0.048, tabletH / 2 - 0.048);
      gl.uniformMatrix4fv(tabletUMV, false, tabletMv);
      gl.uniformMatrix4fv(tabletUProj, false, proj);
      gl.drawElements(gl.TRIANGLES, tabletGeo.indices.length, gl.UNSIGNED_SHORT, 0);
      gl.disable(gl.DEPTH_TEST);
    };

    const render = (now: number) => {
      resize();
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      if (!prefersReducedMotion) {
        ringAngle += dt * ((Math.PI * 2) / 26);
      }

      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = mat4Perspective((38 * Math.PI) / 180, aspect, 0.1, 20);

      // Gently floating & subtly tilted big 3D POS Tablet
      const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 1.15) * 0.032;
      const swayY = prefersReducedMotion ? -0.14 : -0.14 + Math.sin(elapsed * 0.7) * 0.05;
      const swayX = prefersReducedMotion ? -0.05 : -0.05 + Math.cos(elapsed * 0.85) * 0.025;
      const tabletPose = mat4Multiply(
        mat4Translate(0, floatY, 0),
        mat4Multiply(mat4RotateY(swayY), mat4RotateX(swayX))
      );
      const tabletMv = mat4Multiply(viewMatrix, mat4Multiply(tabletTiltMatrix, tabletPose));

      // Continuous orange text carousel tilted in the opposite direction
      const ribbonMv = mat4Multiply(
        viewMatrix,
        mat4Multiply(ringTiltMatrix, mat4RotateY(-ringAngle))
      );

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // 1. Back half of the orange text carousel (behind tablet)
      drawRibbonPass(ribbonMv, proj, gl.FRONT, 0.14);

      // 2. Big crisp 3D POS Tablet in the center
      drawTablet(tabletMv, proj);

      // 3. Front half of the orange text carousel (in front of tablet)
      drawRibbonPass(ribbonMv, proj, gl.BACK, 1.0);

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (ribbonTex) gl.deleteTexture(ribbonTex);
      if (tabletScreenTex) gl.deleteTexture(tabletScreenTex);
      gl.deleteBuffer(rPosBuf);
      gl.deleteBuffer(rUvBuf);
      gl.deleteBuffer(rNormBuf);
      gl.deleteBuffer(rIdxBuf);
      gl.deleteBuffer(tabletPosBuf);
      gl.deleteBuffer(tabletNormBuf);
      gl.deleteBuffer(tabletUvBuf);
      gl.deleteBuffer(tabletIdxBuf);
      gl.deleteProgram(ribbonProgram);
      gl.deleteProgram(tabletProgram);
      gl.deleteShader(ribbonVs);
      gl.deleteShader(ribbonFs);
      gl.deleteShader(tabletVs);
      gl.deleteShader(tabletFs);
    };
  }, [items, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="LDOI Products and Services 3D Carousel"
      className="w-full h-full block"
    />
  );
};
