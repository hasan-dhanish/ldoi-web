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

const VERTEX_SHADER = `
  attribute vec3 aPosition;
  attribute vec2 aUv;
  attribute vec3 aNormal;

  uniform mat4 uModelView;
  uniform mat4 uProjection;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vPosView;

  void main() {
    vec4 posView = uModelView * vec4(aPosition, 1.0);
    vPosView = posView.xyz;
    vNormalView = normalize((uModelView * vec4(aNormal, 0.0)).xyz);
    vUv = aUv;
    gl_Position = uProjection * posView;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uTexture;
  uniform sampler2D uBgTexture;
  uniform float uHoverHighlight;
  uniform vec2 uCanvasSize;
  uniform float uOpaqueFront;
  uniform float uEntranceAlpha;

  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vPosView;

  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  float hash12(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  void main() {
    if (uEntranceAlpha <= 0.001) discard;

    vec2 p = vUv - 0.5;
    float d = sdRoundedBox(p, vec2(0.492, 0.492), 0.115);

    // Smooth anti-aliased outer card edge (borderless frosted glass)
    float edgeMask = 1.0 - smoothstep(-0.004, 0.004, d);
    if (edgeMask <= 0.001) discard;

    // Sample genuinely blurred backdrop (background + back-facing cards) with subtle curved-glass refraction
    vec2 localUv = gl_FragCoord.xy / max(uCanvasSize, vec2(1.0));
    vec2 refractOffset = vNormalView.xy * (gl_FrontFacing ? 0.016 : 0.008);
    vec3 blurredBg = texture2D(uBgTexture, clamp(localUv + refractOffset, 0.008, 0.992)).rgb;

    // Smoked frosted glass tint + subtle milky light scatter so warm background & back cards glow through
    vec3 darkSmoked = vec3(0.055, 0.078, 0.076);
    float tintStrength = gl_FrontFacing ? mix(0.44, 0.52, uHoverHighlight) : 0.48;
    vec3 frostedGlass = mix(blurredBg, darkSmoked, tintStrength) + vec3(0.045, 0.048, 0.046);

    // Diagonal glass sheen + Fresnel rim lighting along the cylindrical curve
    float sheen = clamp((vUv.y * 0.55 + (1.0 - vUv.x) * 0.35 - 0.15) * 0.11, 0.0, 0.11);
    vec3 viewDir = normalize(-vPosView);
    float facing = abs(dot(normalize(vNormalView), viewDir));
    float fresnel = pow(1.0 - facing, 2.2) * 0.18;

    // Fine acid-etched frosted glass micro-grain
    float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.022;

    vec3 bgRgb = frostedGlass + vec3(sheen + fresnel + grain);

    // Sample crisp 2D card UI texture
    vec4 tex = texture2D(uTexture, vUv);
    vec3 finalRgb = mix(bgRgb, tex.rgb, tex.a);

    // Front cards composite the already-blurred backdrop at full opacity so no unblurred pixels bleed through;
    // back-facing cards fade softly for 3D ring depth
    float surfaceAlpha = gl_FrontFacing ? (uOpaqueFront > 0.5 ? 1.0 : 0.52) : 0.38;
    float finalAlpha = max(surfaceAlpha, tex.a * (gl_FrontFacing ? 1.0 : 0.38)) * edgeMask * uEntranceAlpha;

    gl_FragColor = vec4(finalRgb * finalAlpha, finalAlpha);
  }
`;

const QUAD_VERTEX_SHADER = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = aPos * 0.5 + 0.5;
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const BG_COMPOSITE_FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D uBgTexture;
  uniform vec4 uBgViewportRect;
  uniform float uHasBg;
  varying vec2 vUv;
  void main() {
    vec3 cream = vec3(0.965, 0.949, 0.918);
    if (uHasBg < 0.5) {
      gl_FragColor = vec4(cream, 1.0);
      return;
    }
    vec2 bgUv = uBgViewportRect.xy + vUv * uBgViewportRect.zw;
    vec3 bgCol = texture2D(uBgTexture, clamp(bgUv, 0.002, 0.998)).rgb;
    vec3 comp = mix(cream, bgCol, 0.28);
    gl_FragColor = vec4(comp, 1.0);
  }
`;

const BLUR_FRAGMENT_SHADER = `
  precision mediump float;
  uniform sampler2D uTex;
  uniform vec2 uDirection;
  varying vec2 vUv;
  void main() {
    vec4 sum = vec4(0.0);
    sum += texture2D(uTex, clamp(vUv - 4.0 * uDirection, 0.002, 0.998)) * 0.051;
    sum += texture2D(uTex, clamp(vUv - 3.0 * uDirection, 0.002, 0.998)) * 0.0918;
    sum += texture2D(uTex, clamp(vUv - 2.0 * uDirection, 0.002, 0.998)) * 0.12245;
    sum += texture2D(uTex, clamp(vUv - 1.0 * uDirection, 0.002, 0.998)) * 0.1531;
    sum += texture2D(uTex, clamp(vUv, 0.002, 0.998)) * 0.1633;
    sum += texture2D(uTex, clamp(vUv + 1.0 * uDirection, 0.002, 0.998)) * 0.1531;
    sum += texture2D(uTex, clamp(vUv + 2.0 * uDirection, 0.002, 0.998)) * 0.12245;
    sum += texture2D(uTex, clamp(vUv + 3.0 * uDirection, 0.002, 0.998)) * 0.0918;
    sum += texture2D(uTex, clamp(vUv + 4.0 * uDirection, 0.002, 0.998)) * 0.051;
    gl_FragColor = sum;
  }
`;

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

function drawCardIcon(
  ctx: CanvasRenderingContext2D,
  iconType: CurvedCarouselItem['iconType'],
  cx: number,
  cy: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (iconType === 'school') {
    // Graduation cap
    ctx.beginPath();
    ctx.moveTo(0, -11);
    ctx.lineTo(15, -4);
    ctx.lineTo(0, 3);
    ctx.lineTo(-15, -4);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-9, 0);
    ctx.lineTo(-9, 9);
    ctx.quadraticCurveTo(0, 14, 9, 9);
    ctx.lineTo(9, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(15, -4);
    ctx.lineTo(15, 7);
    ctx.stroke();
  } else if (iconType === 'restaurant') {
    // Fork & knife silhouette
    ctx.beginPath();
    ctx.moveTo(-7, -12);
    ctx.lineTo(-7, 12);
    ctx.moveTo(-11, -12);
    ctx.lineTo(-11, -3);
    ctx.quadraticCurveTo(-7, 1, -3, -3);
    ctx.lineTo(-3, -12);
    ctx.moveTo(8, -12);
    ctx.lineTo(8, 12);
    ctx.moveTo(8, -12);
    ctx.quadraticCurveTo(13, -6, 8, 1);
    ctx.stroke();
  } else if (iconType === 'cafe') {
    // Coffee cup
    ctx.beginPath();
    ctx.moveTo(-10, -4);
    ctx.lineTo(6, -4);
    ctx.lineTo(4, 10);
    ctx.quadraticCurveTo(-2, 13, -8, 10);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.quadraticCurveTo(13, -2, 12, 4);
    ctx.quadraticCurveTo(11, 8, 5, 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-5, -11);
    ctx.lineTo(-5, -8);
    ctx.moveTo(1, -11);
    ctx.lineTo(1, -8);
    ctx.stroke();
  } else if (iconType === 'hardware') {
    // CPU chip
    ctx.strokeRect(-8, -8, 16, 16);
    ctx.strokeRect(-3, -3, 6, 6);
    for (const offset of [-4, 4]) {
      ctx.beginPath();
      ctx.moveTo(offset, -13);
      ctx.lineTo(offset, -8);
      ctx.moveTo(offset, 8);
      ctx.lineTo(offset, 13);
      ctx.moveTo(-13, offset);
      ctx.lineTo(-8, offset);
      ctx.moveTo(8, offset);
      ctx.lineTo(13, offset);
      ctx.stroke();
    }
  } else if (iconType === 'bell') {
    // Bell
    ctx.beginPath();
    ctx.moveTo(-10, 6);
    ctx.quadraticCurveTo(-10, -9, 0, -11);
    ctx.quadraticCurveTo(10, -9, 10, 6);
    ctx.lineTo(13, 9);
    ctx.lineTo(-13, 9);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-3, 12);
    ctx.quadraticCurveTo(0, 15, 3, 12);
    ctx.stroke();
  } else {
    // Stacked layers
    for (const dy of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(0, dy - 4);
      ctx.lineTo(13, dy);
      ctx.lineTo(0, dy + 4);
      ctx.lineTo(-13, dy);
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.restore();
}

function createCardTexture(
  gl: WebGLRenderingContext,
  item: CurvedCarouselItem
): WebGLTexture | null {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, size, size);
  const pad = 48;

  // Icon Badge
  if (item.isSchoolErp) {
    ctx.save();
    ctx.shadowColor = 'rgba(242, 100, 34, 0.5)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#F26422';
    drawRoundedRect(ctx, pad, pad, 68, 68, 20);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    drawRoundedRect(ctx, pad, pad, 68, 68, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawCardIcon(ctx, item.iconType, pad + 34, pad + 34);

  // ArrowUpRight on School ERP
  if (item.isSchoolErp) {
    ctx.save();
    ctx.strokeStyle = '#F26422';
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const ax = size - pad - 10;
    const ay = pad + 14;
    ctx.beginPath();
    ctx.moveTo(ax - 18, ay + 18);
    ctx.lineTo(ax, ay);
    ctx.moveTo(ax - 16, ay);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax, ay + 16);
    ctx.stroke();
    ctx.restore();
  }

  // Title & Category
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 35px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(item.title, pad, 206, size - pad * 2);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '500 24px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText(item.category, pad, 254, size - pad * 2);

  // Divider line
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pad, 342);
  ctx.lineTo(size - pad, 342);
  ctx.stroke();

  // Bottom Metric
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 42px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText(item.metric, pad, 376, 240);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.66)';
  ctx.font = '500 21px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
  ctx.fillText(item.metricLabel, pad, 432, 245);

  // Mini Graphic at bottom-right
  const gx = size - pad;
  const gy = size - pad - 4;

  if (item.visual === 'bars') {
    const heights = [30, 50, 40, 68];
    heights.forEach((h, i) => {
      ctx.fillStyle = i === 3 ? '#F26422' : 'rgba(255, 255, 255, 0.36)';
      drawRoundedRect(ctx, gx - (4 - i) * 20 + 4, gy - h, 13, h, 4);
      ctx.fill();
    });
  } else if (item.visual === 'spark') {
    ctx.strokeStyle = '#F26422';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(gx - 110, gy - 8);
    ctx.bezierCurveTo(gx - 85, gy - 18, gx - 70, gy - 42, gx - 50, gy - 32);
    ctx.bezierCurveTo(gx - 30, gy - 24, gx - 16, gy - 54, gx - 4, gy - 58);
    ctx.stroke();
    ctx.fillStyle = '#F26422';
    ctx.beginPath();
    ctx.arc(gx - 4, gy - 58, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (item.visual === 'ring') {
    const rcx = gx - 34;
    const rcy = gy - 34;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.arc(rcx, rcy, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#F26422';
    ctx.beginPath();
    ctx.arc(rcx, rcy, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.45);
    ctx.stroke();
  } else if (item.visual === 'nodes') {
    const ny = gy - 26;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx - 84, ny);
    ctx.lineTo(gx - 10, ny);
    ctx.stroke();
    const pts = [
      { x: gx - 84, r: 7, c: '#F26422' },
      { x: gx - 47, r: 9, c: '#FFFFFF' },
      { x: gx - 10, r: 7, c: 'rgba(242, 100, 34, 0.8)' },
    ];
    pts.forEach((pt) => {
      ctx.fillStyle = pt.c;
      ctx.beginPath();
      ctx.arc(pt.x, ny, pt.r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (item.visual === 'timeline') {
    const widths = [96, 74, 54];
    const colors = ['#F26422', 'rgba(255, 255, 255, 0.32)', 'rgba(242, 100, 34, 0.65)'];
    widths.forEach((w, i) => {
      ctx.fillStyle = colors[i];
      drawRoundedRect(ctx, gx - w, gy - 54 + i * 20, w, 10, 5);
      ctx.fill();
    });
  } else if (item.visual === 'pulse') {
    const heights = [24, 58, 34, 48, 66];
    heights.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.82)' : '#F26422';
      drawRoundedRect(ctx, gx - (5 - i) * 16 + 4, gy - h, 9, h, 4.5);
      ctx.fill();
    });
  }

  const texture = gl.createTexture();
  if (!texture) return null;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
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

function mat4Scale(sx: number, sy: number, sz: number): Float32Array {
  return new Float32Array([
    sx, 0, 0, 0,
    0, sy, 0, 0,
    0, 0, sz, 0,
    0, 0, 0, 1,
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
  onOpenSchoolErp,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isHoveredRef = useRef(false);
  const isHoveringSchoolRef = useRef(false);
  const onOpenSchoolErpRef = useRef(onOpenSchoolErp);
  onOpenSchoolErpRef.current = onOpenSchoolErp;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    // Build smooth cylindrical arc mesh for a single square card (32 horizontal segments)
    const radius = 1.48;
    const arcWidth = 1.24;
    const cardHeight = 1.24;
    const halfArcAngle = arcWidth / (2 * radius);
    const segs = 32;

    const positions: number[] = [];
    const uvs: number[] = [];
    const normals: number[] = [];
    const indices: number[] = [];

    for (let i = 0; i <= segs; i++) {
      const u = i / segs;
      const theta = -halfArcAngle + u * (2 * halfArcAngle);
      const x = radius * Math.sin(theta);
      const z = radius * Math.cos(theta);
      const nx = Math.sin(theta);
      const nz = Math.cos(theta);

      // Top vertex (v = 1)
      positions.push(x, cardHeight / 2, z);
      uvs.push(u, 1);
      normals.push(nx, 0, nz);

      // Bottom vertex (v = 0)
      positions.push(x, -cardHeight / 2, z);
      uvs.push(u, 0);
      normals.push(nx, 0, nz);
    }

    for (let i = 0; i < segs; i++) {
      const topLeft = i * 2;
      const bottomLeft = i * 2 + 1;
      const topRight = (i + 1) * 2;
      const bottomRight = (i + 1) * 2 + 1;
      indices.push(topLeft, bottomLeft, topRight);
      indices.push(topRight, bottomLeft, bottomRight);
    }

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
    const aPosition = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPosition);
    gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

    const uvBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
    const aUv = gl.getAttribLocation(program, 'aUv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
    const aNormal = gl.getAttribLocation(program, 'aNormal');
    gl.enableVertexAttribArray(aNormal);
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const uModelView = gl.getUniformLocation(program, 'uModelView');
    const uProjection = gl.getUniformLocation(program, 'uProjection');
    const uTexture = gl.getUniformLocation(program, 'uTexture');
    const uBgTexture = gl.getUniformLocation(program, 'uBgTexture');
    const uHoverHighlight = gl.getUniformLocation(program, 'uHoverHighlight');
    const uCanvasSize = gl.getUniformLocation(program, 'uCanvasSize');
    const uOpaqueFront = gl.getUniformLocation(program, 'uOpaqueFront');
    const uEntranceAlpha = gl.getUniformLocation(program, 'uEntranceAlpha');

    // Compile helper programs for GPU background compositing & 2-pass Gaussian frost blur
    const quadVs = compileShader(gl, gl.VERTEX_SHADER, QUAD_VERTEX_SHADER);
    const bgFs = compileShader(gl, gl.FRAGMENT_SHADER, BG_COMPOSITE_FRAGMENT_SHADER);
    const blurFs = compileShader(gl, gl.FRAGMENT_SHADER, BLUR_FRAGMENT_SHADER);
    if (!quadVs || !bgFs || !blurFs) return;

    const bgProgram = gl.createProgram();
    const blurProgram = gl.createProgram();
    if (!bgProgram || !blurProgram) return;
    gl.attachShader(bgProgram, quadVs);
    gl.attachShader(bgProgram, bgFs);
    gl.linkProgram(bgProgram);
    gl.attachShader(blurProgram, quadVs);
    gl.attachShader(blurProgram, blurFs);
    gl.linkProgram(blurProgram);
    if (
      !gl.getProgramParameter(bgProgram, gl.LINK_STATUS) ||
      !gl.getProgramParameter(blurProgram, gl.LINK_STATUS)
    ) {
      return;
    }

    const quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const bgAPos = gl.getAttribLocation(bgProgram, 'aPos');
    const bgUBgTex = gl.getUniformLocation(bgProgram, 'uBgTexture');
    const bgURect = gl.getUniformLocation(bgProgram, 'uBgViewportRect');
    const bgUHasBg = gl.getUniformLocation(bgProgram, 'uHasBg');

    const blurAPos = gl.getAttribLocation(blurProgram, 'aPos');
    const blurUTex = gl.getUniformLocation(blurProgram, 'uTex');
    const blurUDir = gl.getUniformLocation(blurProgram, 'uDirection');

    const FBO_SIZE = 512;
    const createFbo = () => {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        FBO_SIZE,
        FBO_SIZE,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        null
      );
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        tex,
        0
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo, tex };
    };

    const sceneFbo = createFbo();
    const blurFboA = createFbo();
    const blurFboB = createFbo();

    const textures = items.map((item) => createCardTexture(gl, item));

    const bgTexture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, bgTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([246, 242, 234, 255])
    );

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    let ringAngle = 0.25;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    // Store latest screen-space bounds for School ERP hit testing
    let schoolCardScreenRect: {
      cx: number;
      cy: number;
      halfW: number;
      halfH: number;
      isFront: boolean;
    } | null = null;

    const handlePointerMove = (e: PointerEvent) => {
      isHoveredRef.current = true;
      if (!schoolCardScreenRect || !schoolCardScreenRect.isFront) {
        isHoveringSchoolRef.current = false;
        canvas.style.cursor = 'default';
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const inside =
        Math.abs(px - schoolCardScreenRect.cx) <= schoolCardScreenRect.halfW &&
        Math.abs(py - schoolCardScreenRect.cy) <= schoolCardScreenRect.halfH;
      isHoveringSchoolRef.current = inside;
      canvas.style.cursor = inside ? 'pointer' : 'default';
    };

    const handlePointerLeave = () => {
      isHoveredRef.current = false;
      isHoveringSchoolRef.current = false;
      canvas.style.cursor = 'default';
    };

    const handleClick = (e: MouseEvent) => {
      if (!schoolCardScreenRect || !schoolCardScreenRect.isFront) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const inside =
        Math.abs(px - schoolCardScreenRect.cx) <= schoolCardScreenRect.halfW &&
        Math.abs(py - schoolCardScreenRect.cy) <= schoolCardScreenRect.halfH;
      if (inside && onOpenSchoolErpRef.current) {
        onOpenSchoolErpRef.current();
      }
    };

    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerleave', handlePointerLeave);
    canvas.addEventListener('click', handleClick);

    const viewMatrix = mat4Translate(0, 0, -4.95);
    const tiltMatrix = mat4Multiply(
      mat4RotateZ((7 * Math.PI) / 180),
      mat4RotateX((8 * Math.PI) / 180)
    );

    const drawQuad = (aPosLoc: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.enableVertexAttribArray(aPosLoc);
      gl.vertexAttribPointer(aPosLoc, 2, gl.FLOAT, false, 0, 0);
      if (aUv !== aPosLoc) gl.disableVertexAttribArray(aUv);
      if (aNormal !== aPosLoc) gl.disableVertexAttribArray(aNormal);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const runBlur = (srcTex: WebGLTexture | null) => {
      gl.disable(gl.BLEND);
      gl.viewport(0, 0, FBO_SIZE, FBO_SIZE);
      gl.useProgram(blurProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(blurUTex, 0);

      const step1 = 1.6 / FBO_SIZE;
      const step2 = 3.2 / FBO_SIZE;

      // Pass 1: Horizontal (srcTex -> blurFboA)
      gl.bindFramebuffer(gl.FRAMEBUFFER, blurFboA.fbo);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.uniform2f(blurUDir, step1, 0);
      drawQuad(blurAPos);

      // Pass 2: Vertical (blurFboA -> blurFboB)
      gl.bindFramebuffer(gl.FRAMEBUFFER, blurFboB.fbo);
      gl.bindTexture(gl.TEXTURE_2D, blurFboA.tex);
      gl.uniform2f(blurUDir, 0, step1);
      drawQuad(blurAPos);

      // Pass 3: Wide Horizontal (blurFboB -> blurFboA)
      gl.bindFramebuffer(gl.FRAMEBUFFER, blurFboA.fbo);
      gl.bindTexture(gl.TEXTURE_2D, blurFboB.tex);
      gl.uniform2f(blurUDir, step2, 0);
      drawQuad(blurAPos);

      // Pass 4: Wide Vertical (blurFboA -> blurFboB)
      gl.bindFramebuffer(gl.FRAMEBUFFER, blurFboB.fbo);
      gl.bindTexture(gl.TEXTURE_2D, blurFboA.tex);
      gl.uniform2f(blurUDir, 0, step2);
      drawQuad(blurAPos);
    };

    const bindCardProgram = (
      proj: Float32Array,
      viewW: number,
      viewH: number,
      backdropTex: WebGLTexture | null,
      opaqueFront: boolean
    ) => {
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(aPosition);
      gl.vertexAttribPointer(aPosition, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, uvBuf);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
      gl.enableVertexAttribArray(aNormal);
      gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);

      gl.uniformMatrix4fv(uProjection, false, proj);
      gl.uniform2f(uCanvasSize, viewW, viewH);
      gl.uniform1f(uOpaqueFront, opaqueFront ? 1.0 : 0.0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, backdropTex);
      gl.uniform1i(uBgTexture, 1);
    };

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      // Staggered entrance timing: each card zooms into place separately, then ring begins to scroll
      const stagger = 0.12;
      const cardAnimDur = 0.78;
      const totalEntranceDur = (items.length - 1) * stagger + cardAnimDur;

      if (!prefersReducedMotion && !isHoveredRef.current && elapsed > totalEntranceDur) {
        const scrollRamp = Math.min(1, (elapsed - totalEntranceDur) / 0.35);
        ringAngle += dt * ((Math.PI * 2) / 28) * scrollRamp;
      }

      const aspect = canvas.width / Math.max(1, canvas.height);
      const proj = mat4Perspective((38 * Math.PI) / 180, aspect, 0.1, 20);

      const rect = canvas.getBoundingClientRect();
      const bgCanvas = document.querySelector<HTMLCanvasElement>(
        'canvas[data-shader-bg="true"]'
      );

      let hasBg = false;
      let uOffset = 0;
      let vOffset = 0;
      let uScale = 1;
      let vScale = 1;

      if (bgCanvas && bgCanvas.width > 1) {
        const bgRect = bgCanvas.getBoundingClientRect();
        if (bgRect.width > 0 && bgRect.height > 0) {
          hasBg = true;
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, bgTexture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bgCanvas
          );
          uOffset = (rect.left - bgRect.left) / bgRect.width;
          vOffset = 1.0 - (rect.bottom - bgRect.top) / bgRect.height;
          uScale = rect.width / bgRect.width;
          vScale = rect.height / bgRect.height;
        }
      }

      // 1. Render live unblurred fluted background into sceneFbo
      gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo.fbo);
      gl.viewport(0, 0, FBO_SIZE, FBO_SIZE);
      gl.disable(gl.BLEND);
      gl.useProgram(bgProgram);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, bgTexture);
      gl.uniform1i(bgUBgTex, 0);
      gl.uniform4f(bgURect, uOffset, vOffset, uScale, vScale);
      gl.uniform1f(bgUHasBg, hasBg ? 1.0 : 0.0);
      drawQuad(bgAPos);

      // 2. Blur background only -> blurFboB.tex
      runBlur(sceneFbo.tex);

      // Compute model-view matrices and sort back-to-front by view-space center Z
      const drawList = items.map((item, idx) => {
        const cardAngle = ringAngle + (idx * Math.PI * 2) / items.length;
        let cardScale = 1;
        let radialZoom = 0;
        let entranceAlpha = 1;

        if (!prefersReducedMotion) {
          const localT = Math.max(0, Math.min(1, (elapsed - idx * stagger) / cardAnimDur));
          if (localT <= 0) {
            cardScale = 0.001;
            entranceAlpha = 0;
          } else {
            // Smooth quartic ease-out for crisp zoom-out (big to small) into place
            const ease = 1 - Math.pow(1 - localT, 4);
            cardScale = 1.85 - 0.85 * ease;
            radialZoom = (1 - ease) * 0.95;
            entranceAlpha = Math.min(1, localT / 0.35);
          }
        }

        // Scale around card's own center (0, 0, radius) and zoom forward into ring slot
        const localZoom = mat4Multiply(
          mat4Translate(0, 0, radius + radialZoom),
          mat4Multiply(mat4Scale(cardScale, cardScale, cardScale), mat4Translate(0, 0, -radius))
        );
        const model = mat4Multiply(tiltMatrix, mat4Multiply(mat4RotateY(cardAngle), localZoom));
        const mv = mat4Multiply(viewMatrix, model);
        const centerZ = mv[2] * 0 + mv[6] * 0 + mv[10] * radius + mv[14];
        const centerX = mv[0] * 0 + mv[4] * 0 + mv[8] * radius + mv[12];
        const centerY = mv[1] * 0 + mv[5] * 0 + mv[9] * radius + mv[13];
        return { item, idx, mv, centerX, centerY, centerZ, entranceAlpha };
      });

      drawList.sort((a, b) => a.centerZ - b.centerZ);
      const backCards = drawList.filter((e) => e.centerZ <= -4.95 && e.entranceAlpha > 0.001);
      const frontCards = drawList.filter((e) => e.centerZ > -4.95 && e.entranceAlpha > 0.001);

      const drawCardEntries = (entries: typeof drawList) => {
        for (const entry of entries) {
          const tex = textures[entry.idx];
          if (!tex) continue;
          gl.uniformMatrix4fv(uModelView, false, entry.mv);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniform1i(uTexture, 0);
          gl.uniform1f(
            uHoverHighlight,
            entry.item.isSchoolErp && isHoveringSchoolRef.current ? 1.0 : 0.0
          );
          gl.uniform1f(uEntranceAlpha, entry.entranceAlpha);
          gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }
      };

      // 3. Draw back-facing cards onto main canvas (softly frosted over blurred background)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (backCards.length > 0) {
        bindCardProgram(proj, canvas.width, canvas.height, blurFboB.tex, false);
        drawCardEntries(backCards);
      }

      // 4. Composite back-facing cards into sceneFbo and blur (background + back cards) -> blurFboB.tex
      if (backCards.length > 0) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, sceneFbo.fbo);
        gl.viewport(0, 0, FBO_SIZE, FBO_SIZE);
        bindCardProgram(proj, FBO_SIZE, FBO_SIZE, blurFboB.tex, false);
        drawCardEntries(backCards);
        runBlur(sceneFbo.tex);
      }

      // 5. Draw front-facing cards onto main canvas sampling the genuinely blurred scene (background + back cards)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      bindCardProgram(proj, canvas.width, canvas.height, blurFboB.tex, true);
      drawCardEntries(frontCards);

      // Update School ERP hit-test bounds
      schoolCardScreenRect = null;
      for (const entry of drawList) {
        if (entry.item.isSchoolErp) {
          const clipX = proj[0] * entry.centerX + proj[8] * entry.centerZ;
          const clipY = proj[5] * entry.centerY + proj[9] * entry.centerZ;
          const clipW = -entry.centerZ;
          if (clipW > 0.1) {
            const ndcX = clipX / clipW;
            const ndcY = clipY / clipW;
            const sx = (ndcX * 0.5 + 0.5) * rect.width;
            const sy = (0.5 - ndcY * 0.5) * rect.height;
            const approxCardPx = (cardHeight / 2) * (proj[5] / clipW) * (rect.height * 0.5);
            schoolCardScreenRect = {
              cx: sx,
              cy: sy,
              halfW: approxCardPx,
              halfH: approxCardPx,
              isFront: entry.centerZ > -4.95,
            };
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
      canvas.removeEventListener('click', handleClick);
      textures.forEach((t) => t && gl.deleteTexture(t));
      if (bgTexture) gl.deleteTexture(bgTexture);
      [sceneFbo, blurFboA, blurFboB].forEach((f) => {
        if (f.fbo) gl.deleteFramebuffer(f.fbo);
        if (f.tex) gl.deleteTexture(f.tex);
      });
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(uvBuf);
      gl.deleteBuffer(normBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteBuffer(quadBuf);
      gl.deleteProgram(program);
      gl.deleteProgram(bgProgram);
      gl.deleteProgram(blurProgram);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteShader(quadVs);
      gl.deleteShader(bgFs);
      gl.deleteShader(blurFs);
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
