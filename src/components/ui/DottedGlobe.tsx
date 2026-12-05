import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

interface DottedGlobeProps {
  className?: string;
  variant?: 'light' | 'dark';
}

// Simplified [lon, lat] continent outlines for clean dotted-land sampling
const LAND_POLYGONS: Array<Array<[number, number]>> = [
  // Africa
  [
    [-17, 15], [-16, 28], [-6, 36], [10, 37], [12, 33], [25, 32], [33, 31],
    [43, 12], [51, 12], [49, 4], [41, -2], [40, -11], [35, -24], [28, -33],
    [18, -35], [14, -22], [12, -6], [9, 4], [2, 6], [-8, 5], [-15, 11],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [49, -12], [44, -17],
  ],
  // Europe
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [8, 58],
    [5, 61], [15, 69], [28, 71], [32, 69], [28, 60], [21, 55], [14, 54],
    [12, 45], [18, 40], [23, 38], [29, 41], [28, 46], [20, 44], [12, 44],
    [7, 43], [3, 42], [-5, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [-5, 58], [-2, 58], [1, 52],
  ],
  // Asia & Middle East & India & SE Asia
  [
    [28, 41], [36, 37], [35, 31], [44, 13], [59, 22], [56, 26], [49, 30],
    [54, 25], [62, 25], [68, 24], [73, 19], [77, 8], [81, 15], [88, 22],
    [92, 21], [97, 16], [100, 13], [104, 2], [103, 10], [109, 13], [108, 21],
    [117, 24], [122, 31], [120, 38], [126, 38], [129, 35], [131, 43],
    [141, 52], [140, 60], [160, 62], [178, 66], [170, 70], [130, 72],
    [100, 76], [70, 72], [60, 69], [40, 67], [32, 69], [30, 60], [38, 47],
  ],
  // Japan
  [
    [130, 32], [136, 34], [141, 38], [145, 44], [141, 44], [139, 36], [132, 34],
  ],
  // Indonesia / Borneo / Sumatra
  [
    [96, 5], [105, -6], [114, -8], [106, -3],
  ],
  [
    [109, 2], [118, 5], [117, -3], [111, -3],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -15], [142, -11], [149, -20],
    [153, -28], [150, -37], [141, -38], [135, -34], [128, -32], [115, -34],
    [113, -26],
  ],
  // North America
  [
    [-168, 66], [-162, 55], [-140, 60], [-125, 49], [-124, 40], [-117, 32],
    [-105, 20], [-92, 15], [-84, 10], [-78, 9], [-83, 15], [-87, 21],
    [-97, 26], [-90, 29], [-82, 25], [-80, 31], [-75, 35], [-70, 42],
    [-64, 45], [-55, 52], [-65, 60], [-78, 63], [-92, 62], [-95, 70],
    [-125, 71], [-156, 71],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-18, 81], [-55, 82], [-68, 76], [-54, 68],
  ],
  // South America
  [
    [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-39, -18],
    [-48, -28], [-55, -35], [-65, -43], [-68, -54], [-74, -52], [-73, -40],
    [-71, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2],
  ],
];

function pointInPoly(lon: number, lat: number, poly: Array<[number, number]>): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  for (let i = 0; i < LAND_POLYGONS.length; i++) {
    if (pointInPoly(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

function latLonToVec(latDeg: number, lonDeg: number): [number, number, number] {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return [
    Math.cos(lat) * Math.sin(lon),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lon),
  ];
}

// Connected global hubs [lon, lat]
const HUBS: Array<[number, number]> = [
  [-0.1, 51.5],  // London
  [18.0, 59.3],  // Stockholm
  [55.3, 25.2],  // Dubai
  [77.6, 13.0],  // Bengaluru
  [103.8, 1.3],  // Singapore
  [28.0, -26.2], // Johannesburg
  [-74.0, 40.7], // New York
  [139.7, 35.7], // Tokyo
];

const ARCS: Array<[number, number]> = [
  [0, 2], // London -> Dubai
  [2, 3], // Dubai -> Bengaluru
  [3, 4], // Bengaluru -> Singapore
  [1, 6], // Stockholm -> New York
  [2, 5], // Dubai -> Johannesburg
  [4, 7], // Singapore -> Tokyo
];

export const DottedGlobe: React.FC<DottedGlobeProps> = ({
  className,
  variant = 'light',
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDark = variant === 'dark';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Precompute land dot vectors using a uniform Fibonacci sphere distribution
    const landDots: Array<[number, number, number]> = [];
    const totalSamples = 4200;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < totalSamples; i++) {
      const y = 1 - (i / (totalSamples - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;
      const lat = (Math.asin(y) * 180) / Math.PI;
      const lon = (Math.atan2(x, z) * 180) / Math.PI;
      if (isLand(lon, lat)) {
        landDots.push([x, y, z]);
      }
    }

    const hubVecs = HUBS.map(([lon, lat]) => latLonToVec(lat, lon));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();
    window.addEventListener('resize', resize);

    let angle = -0.65; // Start showing Europe, Africa, Middle East, India
    const tilt = 0.28; // Slight axial tilt
    const cosTilt = Math.cos(tilt);
    const sinTilt = Math.sin(tilt);
    let lastTime = performance.now();
    let rafId = 0;

    const project = (vx: number, vy: number, vz: number, rotY: number) => {
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const rx = vx * cosY + vz * sinY;
      const rz0 = -vx * sinY + vz * cosY;
      const ry = vy * cosTilt - rz0 * sinTilt;
      const rz = vy * sinTilt + rz0 * cosTilt;
      return { x: rx, y: -ry, z: rz };
    };

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      if (!prefersReducedMotion) {
        angle += dt * 0.16;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.42;

      // Soft outer orange-tinted atmospheric halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.82, cx, cy, radius * 1.18);
      halo.addColorStop(0, isDark ? 'rgba(242, 100, 34, 0.22)' : 'rgba(242, 100, 34, 0.12)');
      halo.addColorStop(0.55, isDark ? 'rgba(242, 100, 34, 0.07)' : 'rgba(242, 100, 34, 0.04)');
      halo.addColorStop(1, 'rgba(242, 100, 34, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Translucent sphere so card backdrop & glow blend through
      const sphereGrad = ctx.createRadialGradient(
        cx + radius * 0.28,
        cy - radius * 0.18,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      if (isDark) {
        sphereGrad.addColorStop(0, 'rgba(42, 38, 36, 0.65)');
        sphereGrad.addColorStop(0.55, 'rgba(22, 21, 20, 0.55)');
        sphereGrad.addColorStop(1, 'rgba(10, 10, 11, 0.82)');
      } else {
        sphereGrad.addColorStop(0, 'rgba(255, 250, 245, 0.62)');
        sphereGrad.addColorStop(0.55, 'rgba(244, 245, 247, 0.42)');
        sphereGrad.addColorStop(1, 'rgba(24, 23, 22, 0.08)');
      }
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(24, 23, 22, 0.12)';
      ctx.lineWidth = Math.max(1, radius * 0.006);
      ctx.stroke();

      // Dotted continents (front-facing hemisphere only)
      const dotR = Math.max(0.9, radius * 0.0115);
      for (let i = 0; i < landDots.length; i++) {
        const [lx, ly, lz] = landDots[i];
        const p = project(lx, ly, lz, angle);
        if (p.z <= 0) continue;
        const alpha = isDark
          ? 0.22 + 0.58 * Math.pow(p.z, 0.7)
          : 0.18 + 0.52 * Math.pow(p.z, 0.7);
        ctx.fillStyle = isDark
          ? `rgba(244, 245, 247, ${alpha.toFixed(3)})`
          : `rgba(63, 58, 52, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx + p.x * radius, cy + p.y * radius, dotR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dotted great-circle arcs connecting hubs with constant back-and-forth pulse
      const arcSteps = 44;
      const timeSec = now * 0.001;
      for (let a = 0; a < ARCS.length; a++) {
        const [idxA, idxB] = ARCS[a];
        const va = hubVecs[idxA];
        const vb = hubVecs[idxB];
        const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]));
        const omega = Math.acos(dot);
        const sinOmega = Math.sin(omega);

        // Smooth ping-pong phase (0 -> 1 -> 0) per arc
        const pulseT = prefersReducedMotion
          ? 0.5
          : 0.5 - 0.5 * Math.cos(timeSec * 1.9 + a * 1.15);

        for (let s = 1; s < arcSteps; s++) {
          const t = s / arcSteps;
          let ix: number;
          let iy: number;
          let iz: number;
          if (sinOmega < 1e-4) {
            ix = va[0];
            iy = va[1];
            iz = va[2];
          } else {
            const w1 = Math.sin((1 - t) * omega) / sinOmega;
            const w2 = Math.sin(t * omega) / sinOmega;
            ix = va[0] * w1 + vb[0] * w2;
            iy = va[1] * w1 + vb[1] * w2;
            iz = va[2] * w1 + vb[2] * w2;
          }
          const elev = 1 + 0.16 * Math.sin(Math.PI * t);
          const p = project(ix * elev, iy * elev, iz * elev, angle);
          if (p.z <= -0.05) continue;

          const dist = Math.abs(t - pulseT);
          const wave = Math.max(0, 1 - dist / 0.22);
          const baseAlpha = Math.max(0.05, Math.min(0.28, (p.z + 0.1) * 0.28));
          const activeAlpha = Math.min(0.95, baseAlpha + wave * 0.72 * Math.max(0.2, p.z + 0.2));
          const dotSize = Math.max(1, radius * (0.009 + wave * 0.011));

          ctx.fillStyle = `rgba(242, 100, 34, ${activeAlpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(cx + p.x * radius, cy + p.y * radius, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Glowing hub points
      for (let i = 0; i < hubVecs.length; i++) {
        const [hx, hy, hz] = hubVecs[i];
        const p = project(hx, hy, hz, angle);
        if (p.z <= 0.02) continue;
        const px = cx + p.x * radius;
        const py = cy + p.y * radius;
        const fade = Math.min(1, p.z * 2.2);

        // Outer ring
        ctx.fillStyle = `rgba(242, 100, 34, ${(0.22 * fade).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(4, radius * 0.045), 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = `rgba(242, 100, 34, ${fade.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2.2, radius * 0.024), 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion, isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className ?? 'w-full h-full block'}
    />
  );
};
