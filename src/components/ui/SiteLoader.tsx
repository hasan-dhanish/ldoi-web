import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const SiteLoader: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'revealing' | 'done'>('loading');

  useEffect(() => {
    if (prefersReducedMotion) {
      const t = window.setTimeout(() => setPhase('done'), 120);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    let rafId = 0;
    const duration = 850;
    const start = performance.now();

    const tick = (now: number) => {
      if (cancelled) return;
      const t = Math.min(1, (now - start) / duration);
      // Smooth cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const minHold = new Promise<void>((resolve) =>
      window.setTimeout(resolve, duration + 120)
    );
    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.ready
        ? Promise.race([
            document.fonts.ready.then(() => undefined),
            new Promise<void>((resolve) => window.setTimeout(resolve, 1100)),
          ])
        : Promise.resolve();

    Promise.all([minHold, fontsReady]).then(() => {
      if (!cancelled) {
        setProgress(100);
        setPhase('revealing');
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  if (phase === 'done') return null;

  const isRevealing = phase === 'revealing';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ y: '0%' }}
      animate={{ y: isRevealing ? '-100%' : '0%' }}
      transition={{ duration: 0.78, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => {
        if (isRevealing) setPhase('done');
      }}
      className={`fixed inset-0 z-[100] bg-[#181716] text-[#F6F2EA] flex flex-col justify-between p-6 sm:p-10 ${
        isRevealing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Top-Left Brand Mark */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#242220] border border-white/10 flex items-center justify-center">
            <span className="w-3.5 h-3.5 rounded-[3px] border-2 border-[#F26422]" />
          </div>
          <span className="font-hero-display text-lg font-bold tracking-tight text-[#F6F2EA]">
            LDOI
          </span>
        </div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#F6F2EA]/45">
          Cloud + Edge
        </span>
      </div>

      {/* Bottom-Right Oversized Counter + Full-Width Hairline Progress */}
      <div className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <span className="text-xs font-mono uppercase tracking-[0.18em] text-[#F6F2EA]/50">
            Initializing systems
          </span>
          <div className="font-hero-display text-6xl sm:text-8xl font-bold tracking-[-0.04em] leading-none tabular-nums">
            {String(progress).padStart(2, '0')}
            <span className="text-[#F26422] font-serif-editorial italic font-normal text-[0.6em] ml-1">
              %
            </span>
          </div>
        </div>

        <div className="w-full h-[2px] bg-white/10 overflow-hidden rounded-full">
          <div
            className="h-full bg-[#F26422] transition-[width] duration-75 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
};
