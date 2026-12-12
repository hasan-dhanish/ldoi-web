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
    const minHoldMs = 900;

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
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden ${
        isRevealing ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Expanding Circular Iris Opening From the Center Logo */}
      <motion.div
        initial={{ width: 0, height: 0 }}
        animate={
          isRevealing
            ? { width: '165vmax', height: '165vmax' }
            : { width: 0, height: 0 }
        }
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
        onAnimationComplete={() => {
          if (isRevealing) setPhase('done');
        }}
        style={{
          boxShadow: '0 0 0 150vmax #1E261D',
        }}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#789575]/45"
      />

      {/* Centered Elldo Tech Logo Draw-In & Wordmark */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={
          isRevealing
            ? { opacity: 0, scale: 1.28 }
            : { opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full h-full flex flex-col items-center justify-center px-6 select-none"
      >
        <div className="relative flex items-center justify-center w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-[#243023] border border-[#789575]/35 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.55)]">
          {/* Subtle Sage Halo */}
          <motion.span
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: [0.25, 0.65, 0.35], scale: [0.95, 1.06, 1] }}
            transition={{ duration: 1.4, ease: 'easeInOut' }}
            className="pointer-events-none absolute -inset-3 rounded-[28px] border border-[#789575]/30"
          />

          {/* Elldo Tech SVG Mark Drawing In */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1024 1024"
            fill="none"
            className="w-16 h-16 sm:w-20 sm:h-20"
          >
            <motion.path
              d="M 426 420 L 426 244 L 580 244 A 188 188 0 0 1 580 620 L 426 620 L 426 580"
              stroke="#E5E8CE"
              strokeWidth="92"
              strokeLinecap="square"
              strokeLinejoin="miter"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            />
            <motion.path
              d="M 556 432 L 246 432 L 246 780 L 604 780"
              stroke="#789575"
              strokeWidth="92"
              strokeLinecap="square"
              strokeLinejoin="miter"
              initial={{ pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </svg>
        </div>

        {/* Brand Name + Minimal Progress */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 flex flex-col items-center gap-2.5"
        >
          <span className="font-hero-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#E5E8CE]">
            Elldo Tech
          </span>
          <div className="flex items-center gap-3">
            <div className="w-28 h-[2px] bg-[#E5E8CE]/15 overflow-hidden rounded-full">
              <div
                className="h-full bg-[#789575] transition-[width] duration-75 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[11px] font-mono tabular-nums text-[#E5E8CE]/60">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
