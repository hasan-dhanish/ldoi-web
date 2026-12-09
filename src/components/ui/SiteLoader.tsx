import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { subscribeLoadingProgress } from '../../lib/loadingRegistry';

export const SiteLoader: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'loading' | 'revealing' | 'done'>('loading');

  useEffect(() => {
    if (prefersReducedMotion) {
      const t = window.setTimeout(() => {
        (window as unknown as { __ldoiRevealed?: boolean }).__ldoiRevealed = true;
        window.dispatchEvent(new CustomEvent('ldoi:site-revealed'));
        setPhase('done');
      }, 120);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    let rafId = 0;

    let windowLoaded = document.readyState === 'complete';
    let fontsLoaded = false;
    let imagesLoaded = false;
    let registryLoaded = false;
    let registryReadyForCheck = false;
    let registryFraction = 1;
    let timedOut = false;

    const startTime = performance.now();
    const minHoldMs = 150;

    // 1. Window load
    const onWindowLoad = () => {
      windowLoaded = true;
    };
    if (!windowLoaded) {
      window.addEventListener('load', onWindowLoad, { once: true });
    }

    // 2. Document fonts
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) fontsLoaded = true;
      });
    } else {
      fontsLoaded = true;
    }

    // 3. Above-the-fold DOM <img> elements (skip lazy offscreen images)
    const waitForDomImages = () => {
      const imgs = Array.from(document.images);
      const pending = imgs.filter(
        (img) => !img.complete && img.loading !== 'lazy'
      );
      if (pending.length === 0) {
        imagesLoaded = true;
        return;
      }
      let remaining = pending.length;
      const onDone = () => {
        remaining -= 1;
        if (remaining <= 0 && !cancelled) {
          imagesLoaded = true;
        }
      };
      pending.forEach((img) => {
        img.addEventListener('load', onDone, { once: true });
        img.addEventListener('error', onDone, { once: true });
      });
    };

    // Give React one frame to mount all initial DOM <img> and child 3D effects
    const initTimer = window.setTimeout(() => {
      if (cancelled) return;
      waitForDomImages();
      registryReadyForCheck = true;
    }, 80);

    // 4. 3D / async component registry
    const unsubscribeRegistry = subscribeLoadingProgress((state) => {
      if (state.total === 0) {
        registryFraction = 1;
        registryLoaded = true;
      } else {
        const doneCount = Math.max(0, state.total - state.pending);
        registryFraction = doneCount / state.total;
        registryLoaded = state.allDone;
      }
    });

    // 5. Safety fallback so a blocked/offline asset never locks the screen forever
    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) timedOut = true;
    }, 12000);

    let displayProgress = 0;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;

      const allReady =
        timedOut ||
        (windowLoaded &&
          fontsLoaded &&
          imagesLoaded &&
          registryReadyForCheck &&
          registryLoaded &&
          elapsed >= minHoldMs);

      const checkScore =
        (windowLoaded ? 0.25 : 0.08) +
        (fontsLoaded ? 0.2 : 0.05) +
        (imagesLoaded ? 0.2 : 0.05) +
        0.35 * registryFraction;

      const target = allReady ? 100 : Math.min(94, Math.round(checkScore * 94));

      // Smoothly ease displayed counter toward target
      displayProgress += (target - displayProgress) * (allReady ? 0.22 : 0.1);
      if (allReady && target - displayProgress < 0.6) {
        displayProgress = 100;
      }

      const rounded = Math.min(100, Math.round(displayProgress));
      setProgress(rounded);

      if (allReady && rounded >= 100) {
        (window as unknown as { __ldoiRevealed?: boolean }).__ldoiRevealed = true;
        window.dispatchEvent(new CustomEvent('ldoi:site-revealed'));
        setPhase('revealing');
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('load', onWindowLoad);
      window.clearTimeout(initTimer);
      window.clearTimeout(safetyTimer);
      unsubscribeRegistry();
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
