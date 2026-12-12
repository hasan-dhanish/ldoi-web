import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

export interface CarouselProject {
  title: string;
  sub: string;
  stat: string;
  icon: LucideIcon;
}

interface CurvedProjectCarouselProps {
  projects: CarouselProject[];
}

const ICON_PATHS: Record<string, string[]> = {
  'School ERP': [
    'M22 10v6',
    'M2 10l10-5 10 5-10 5z',
    'M6 12v5c3 3 9 3 12 0v-5',
  ],
  'POS & Billing': [
    'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z',
    'M2 10h20',
  ],
  'Biometric RFID': [
    'M6 6h12v12H6Z',
    'M9 9h6v6H9Z',
    'M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',
  ],
  'Smart Relays': ['M13 2 3 14h9l-1 8 10-12h-9l1-8z'],
  'Fee Ledger': [
    'M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z',
    'M5 3v4M3 5h4M19 17v4M17 19h4',
  ],
  'Custom IoT': [
    'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0',
    'M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',
    'M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0',
  ],
};

const VERT_SRC = `#version 300 es
layout(location = 0) in vec3 aPos;
layout(location = 1) in vec2 aUv;
uniform mat4 uMvp;
uniform mat4 uMv;
out vec2 vUv;
out vec3 vNormalView;
out vec3 vViewPos;
void main() {
  vUv = aUv;
  // Cylinder radial normal in local space is normalize(vec3(aPos.x, 0.0, aPos.z))
  vec3 localNormal = normalize(vec3(aPos.x, 0.0, aPos.z));
  vNormalView = mat3(uMv) * localNormal;
  vViewPos = (uMv * vec4(aPos, 1.0)).xyz;
  gl_Position = uMvp * vec4(aPos, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vNormalView;
in vec3 vViewPos;
out vec4 fragColor;
uniform sampler2D uTex;
uniform float uBackFade;

void main() {
  vec4 tex = texture(uTex, vUv);
  if (tex.a < 0.01) discard;

  vec3 N = normalize(vNormalView);
  if (!gl_FrontFacing) N = -N;
  vec3 V = normalize(-vViewPos);
  float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

  // Subtle curved-glass specular sheen along grazing angles
  vec3 glassRgb = tex.rgb + vec3(1.0) * fresnel * 0.14;
  float alpha = clamp(tex.a + fresnel * 0.08, 0.0, 1.0) * (gl_FrontFacing ? 1.0 : uBackFade);
  fragColor = vec4(glassRgb * alpha, alpha);
}
`;

const compileShader = (
  gl: WebGL2RenderingContext,
  type: number,
  src: string,
) => {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(log || 'shader compile');
  }
  return sh;
};

const createProgram = (gl: WebGL2RenderingContext, vs: string, fs: string) => {
  const v = compileShader(gl, gl.VERTEX_SHADER, vs);
  const f = compileShader(gl, gl.FRAGMENT_SHADER, fs);
  const p = gl.createProgram();
  if (!p) throw new Error('program');
  gl.attachShader(p, v);
  gl.attachShader(p, f);
  gl.linkProgram(p);
  gl.deleteShader(v);
  gl.deleteShader(f);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(log || 'program link');
  }
  return p;
};

const drawCardCanvas = (proj: CarouselProject) => {
  const W = 520;
  const H = 340;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.clearRect(0, 0, W, H);

  const r = 34;
  const pad = 3;

  // Card rounded body — glassmorphic smoked-emerald/charcoal matching .glass-nav-top
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, r);
  const baseGrad = ctx.createLinearGradient(0, 0, W, H);
  baseGrad.addColorStop(0, 'rgba(8, 21, 16, 0.56)');
  baseGrad.addColorStop(0.55, 'rgba(12, 24, 20, 0.44)');
  baseGrad.addColorStop(1, 'rgba(8, 21, 16, 0.52)');
  ctx.fillStyle = baseGrad;
  ctx.fill();

  // Diagonal frosted glass specular reflection
  ctx.save();
  ctx.clip();
  const sheen = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.85);
  sheen.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  sheen.addColorStop(0.35, 'rgba(255, 255, 255, 0.06)');
  sheen.addColorStop(1, 'rgba(255, 255, 255, 0.01)');
  ctx.fillStyle = sheen;
  ctx.fillRect(pad, pad, W - pad * 2, H - pad * 2);

  // Subtle top inset highlight (like 0 1px 0 0 rgba(255,255,255,0.2) inset)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(r, pad + 3);
  ctx.lineTo(W - r, pad + 3);
  ctx.stroke();
  ctx.restore();

  // Outer glass border matching .glass-nav-top (rgba(255, 255, 255, 0.24))
  ctx.beginPath();
  ctx.roundRect(pad, pad, W - pad * 2, H - pad * 2, r);
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.30)';
  ctx.stroke();

  // Top-left frosted icon badge
  const bx = 34;
  const by = 34;
  const bs = 62;
  ctx.beginPath();
  ctx.roundRect(bx, by, bs, bs, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.26)';
  ctx.stroke();

  // Crisp white vector icon (menu bar style)
  ctx.save();
  ctx.translate(bx + 15, by + 15);
  ctx.scale(32 / 24, 32 / 24);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const paths = ICON_PATHS[proj.title] ?? ICON_PATHS['Custom IoT'];
  for (const d of paths) {
    ctx.stroke(new Path2D(d));
  }
  ctx.restore();

  // Top-right stat pill with #D1462F dot (menu bar CTA accent)
  ctx.font =
    '600 21px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
  const statWidth = ctx.measureText(proj.stat).width;
  const pillW = statWidth + 46;
  const pillH = 38;
  const pillX = W - 34 - pillW;
  const pillY = by + (bs - pillH) / 2;

  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 19);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.stroke();

  // Sage accent dot
  ctx.beginPath();
  ctx.arc(pillX + 18, pillY + pillH / 2, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#789575';
  ctx.fill();

  // Stat text
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillText(proj.stat, W - 34 - 14, pillY + pillH / 2 + 1);

  // Bottom title & subtitle in crisp white like TopNav links
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font =
    '700 34px "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(proj.title, 34, H - 78);

  ctx.font =
    '500 22px "Plus Jakarta Sans", ui-sans-serif, system-ui, -apple-system, sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fillText(proj.sub, 34, H - 40);

  return canvas;
};

// Column-major 4x4 matrix helpers
const matPerspective = (fov: number, aspect: number, near: number, far: number) => {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return [
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ];
};

const matTranslate = (x: number, y: number, z: number) => [
  1, 0, 0, 0,
  0, 1, 0, 0,
  0, 0, 1, 0,
  x, y, z, 1,
];

const matRotateX = (a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
};

const matRotateY = (a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
};

const matRotateZ = (a: number) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
};

const matMul = (a: number[], b: number[]) => {
  const out = new Array<number>(16).fill(0);
  for (let c = 0; c < 4; c++) {
    for (let r = 0; r < 4; r++) {
      out[c * 4 + r] =
        a[r] * b[c * 4] +
        a[4 + r] * b[c * 4 + 1] +
        a[8 + r] * b[c * 4 + 2] +
        a[12 + r] * b[c * 4 + 3];
    }
  }
  return out;
};

export const CurvedProjectCarousel: React.FC<CurvedProjectCarouselProps> = ({
  projects,
}) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
    });
    if (!gl) {
      setFallback(true);
      return;
    }

    let program: WebGLProgram | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let vbo: WebGLBuffer | null = null;
    let ibo: WebGLBuffer | null = null;
    const textures: WebGLTexture[] = [];
    let raf = 0;
    let disposed = false;
    let visible = true;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;
    const onMq = () => {
      reduced = mq.matches;
    };
    mq.addEventListener('change', onMq);

    try {
      program = createProgram(gl, VERT_SRC, FRAG_SRC);
      const uMvp = gl.getUniformLocation(program, 'uMvp');
      const uMv = gl.getUniformLocation(program, 'uMv');
      const uTex = gl.getUniformLocation(program, 'uTex');
      const uBackFade = gl.getUniformLocation(program, 'uBackFade');

      // Build one smooth curved cylindrical card mesh (28 segments, zero seams)
      const SEG = 28;
      const R = 1.05;
      const ARC = (51 * Math.PI) / 180;
      const HALF_H = 0.315;

      const verts: number[] = [];
      const indices: number[] = [];
      for (let i = 0; i <= SEG; i++) {
        const u = i / SEG;
        const theta = (u - 0.5) * ARC;
        const x = R * Math.sin(theta);
        const z = R * Math.cos(theta);
        // Top vertex
        verts.push(x, HALF_H, z, u, 0);
        // Bottom vertex
        verts.push(x, -HALF_H, z, u, 1);
      }
      for (let i = 0; i < SEG; i++) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, c, b, d);
      }

      vao = gl.createVertexArray();
      vbo = gl.createBuffer();
      ibo = gl.createBuffer();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      gl.bindVertexArray(null);

      // Upload card textures
      const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
      for (const proj of projects) {
        const cardCanvas = drawCardCanvas(proj);
        const tex = gl.createTexture();
        if (!tex) continue;
        textures.push(tex);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cardCanvas);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) {
          gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        }
      }

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.round(canvas.clientWidth * dpr);
        const h = Math.round(canvas.clientHeight * dpr);
        if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
          canvas.width = w;
          canvas.height = h;
        }
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();

      const io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !raf && !disposed) {
          raf = requestAnimationFrame(frame);
        }
      });
      io.observe(root);

      const start = performance.now();
      const frame = () => {
        raf = 0;
        if (disposed || !visible) return;
        resize();

        const W = canvas.width;
        const H = canvas.height;
        if (W === 0 || H === 0) {
          raf = requestAnimationFrame(frame);
          return;
        }

        const elapsed = (performance.now() - start) / 1000;
        const spin = reduced ? 0.35 : (elapsed * Math.PI * 2) / 24;

        gl.viewport(0, 0, W, H);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);

        const aspect = W / H;
        const projMat = matPerspective((33 * Math.PI) / 180, aspect, 0.1, 20);
        const viewMat = matMul(
          matTranslate(0, 0, -2.90),
          matMul(matRotateZ((-4 * Math.PI) / 180), matRotateX((12 * Math.PI) / 180)),
        );

        // Depth-sort cards back-to-front by view-space Z of their center
        const order = projects
          .map((_, idx) => {
            const angle = spin + (idx * Math.PI * 2) / projects.length;
            const model = matRotateY(angle);
            const mv = matMul(viewMat, model);
            // Center of curved card is at (0, 0, R)
            const vz = mv[2] * 0 + mv[6] * 0 + mv[10] * R + mv[14];
            return { idx, angle, vz };
          })
          .sort((a, b) => a.vz - b.vz);

        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.CULL_FACE);
        gl.uniform1i(uTex, 0);
        gl.uniform1f(uBackFade, 0.65);

        for (const item of order) {
          const model = matRotateY(item.angle);
          const mv = matMul(viewMat, model);
          const mvp = matMul(projMat, mv);
          gl.uniformMatrix4fv(uMv, false, mv);
          gl.uniformMatrix4fv(uMvp, false, mvp);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[item.idx] ?? null);
          gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
        }

        gl.bindVertexArray(null);
        raf = requestAnimationFrame(frame);
      };

      raf = requestAnimationFrame(frame);

      return () => {
        disposed = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        mq.removeEventListener('change', onMq);
        for (const t of textures) gl.deleteTexture(t);
        if (vbo) gl.deleteBuffer(vbo);
        if (ibo) gl.deleteBuffer(ibo);
        if (vao) gl.deleteVertexArray(vao);
        if (program) gl.deleteProgram(program);
      };
    } catch {
      setFallback(true);
      mq.removeEventListener('change', onMq);
    }
  }, [projects]);

  return (
    <div
      ref={rootRef}
      className="relative w-full max-w-[600px] h-[330px] sm:h-[390px] flex items-center justify-center select-none"
    >
      {/* Soft ambient floor glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-3 h-20 rounded-full bg-[#D1462F]/15 blur-2xl"
      />

      {fallback ? (
        <div className="grid grid-cols-2 gap-3 w-full">
          {projects.slice(0, 4).map((proj) => {
            const Icon = proj.icon;
            return (
              <div
                key={proj.title}
                className="rounded-2xl bg-[#181716] p-3.5 text-[#F6F2EA] border border-[#D1462F]/30"
              >
                <Icon className="w-4 h-4 text-[#D1462F] mb-2" />
                <p className="text-xs font-bold">{proj.title}</p>
                <p className="text-[10px] text-white/60">{proj.sub}</p>
              </div>
            );
          })}
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          aria-label="Elldo Tech revolving project showcase"
          className="w-full h-full block"
        />
      )}
    </div>
  );
};
