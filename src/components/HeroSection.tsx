import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
  type MotionValue,
} from 'framer-motion';
import {
  CalendarCheck2,
  TrendingUp,
  Award,
  CreditCard,
  Clock,
  CheckCircle2,
} from 'lucide-react';

interface HeroSectionProps {
  onWatchInteractiveDemo?: () => void;
}

// Varied attendance heights for thinner vertical bars
const ATTENDANCE_BARS = [42, 76, 58, 88, 64, 94, 52, 82, 71, 91, 67, 96];

interface Floating3DCardProps {
  baseRotateY: number;
  parallaxY: MotionValue<number>;
  entryX: number;
  entryY: number;
  entryDelay?: number;
  isReady: boolean;
  children: React.ReactNode;
}

const Floating3DCard: React.FC<Floating3DCardProps> = ({
  baseRotateY,
  parallaxY,
  entryX,
  entryY,
  entryDelay = 0,
  isReady,
  children,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  // Per-card local mouse state so only the hovered card reacts
  const localX = useMotionValue(0);
  const localY = useMotionValue(0);
  const spotX = useMotionValue(50);
  const spotY = useMotionValue(50);

  const smoothX = useSpring(localX, { stiffness: 240, damping: 22, mass: 0.5 });
  const smoothY = useSpring(localY, { stiffness: 240, damping: 22, mass: 0.5 });

  const rotateY = useTransform(
    smoothX,
    [-0.5, 0.5],
    [baseRotateY - 14, baseRotateY + 14]
  );
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);

  const glareBg = useMotionTemplate`radial-gradient(circle at ${spotX}% ${spotY}%, rgba(217, 255, 67, 0.22) 0%, rgba(248, 250, 252, 0.12) 35%, transparent 70%)`;

  const handlePointerEnter = () => {
    setIsHovered(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    setIsHovered(true);
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    localX.set(nx);
    localY.set(ny);
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    localX.set(0);
    localY.set(0);
  };

  return (
    <motion.div
      style={
        prefersReducedMotion
          ? undefined
          : { y: parallaxY, transformStyle: 'preserve-3d' }
      }
    >
      {/* Entrance Layer: delayed zoom-in from out of screen */}
      <motion.div
        initial={
          prefersReducedMotion
            ? false
            : {
                scale: 1.6,
                x: entryX,
                y: entryY,
                z: 200,
              }
        }
        animate={
          isReady || prefersReducedMotion
            ? {
                scale: 1,
                x: 0,
                y: 0,
                z: 60,
              }
            : {
                scale: 1.6,
                x: entryX,
                y: entryY,
                z: 200,
              }
        }
        transition={{
          duration: 0.95,
          delay: 0.85 + entryDelay,
          ease: [0.16, 1, 0.3, 1],
        }}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Interactive Hover Layer: instant spring response on both enter & leave */}
        <motion.div
          ref={cardRef}
          onPointerEnter={handlePointerEnter}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          style={
            prefersReducedMotion
              ? { transform: `rotateY(${baseRotateY}deg)` }
              : {
                  rotateY,
                  rotateX,
                  transformStyle: 'preserve-3d',
                }
          }
          whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 340, damping: 24 }}
          className="pointer-events-auto hero-glass-panel rounded-2xl p-4 text-white w-[225px] h-[145px] flex flex-col justify-between relative cursor-pointer shadow-[0_28px_55px_-14px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.22)_inset]"
        >
        {/* Dynamic Per-Card Specular Spotlight (only visible while hovering) */}
        <motion.div
          aria-hidden="true"
          style={
            prefersReducedMotion
              ? undefined
              : { background: glareBg, opacity: isHovered ? 1 : 0 }
          }
          className="pointer-events-none absolute inset-0 rounded-2xl transition-opacity duration-200"
        />
        {/* Content lifted in Z-space */}
        <div
          className="relative z-10 h-full flex flex-col justify-between"
          style={{ transform: 'translateZ(20px)' }}
        >
          {children}
        </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [loadedCount, setLoadedCount] = useState(0);
  const [timedReady, setTimedReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setTimedReady(true), 450);
    return () => window.clearTimeout(timer);
  }, []);

  const isSceneReady = Boolean(prefersReducedMotion) || loadedCount >= 2 || timedReady;

  // Multi-layer scroll parallax
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  // Back Layer (Pure outdoor college campus): moves slower & settles
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.07, 1.03]);

  // Front Layer (Library interior, student & transparent window frames): moves faster
  const fgY = useTransform(scrollYProgress, [0, 1], [0, 20]);
  const fgScale = useTransform(scrollYProgress, [0, 1], [1.04, 1.12]);

  // Subtle mouse parallax separating foreground library from distant campus
  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const smoothMouseX = useSpring(rawMouseX, { stiffness: 90, damping: 22 });
  const smoothMouseY = useSpring(rawMouseY, { stiffness: 90, damping: 22 });

  const bgMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [6, -6]);
  const bgMouseY = useTransform(smoothMouseY, [-0.5, 0.5], [4, -4]);
  const fgMouseX = useTransform(smoothMouseX, [-0.5, 0.5], [15, -15]);
  const fgMouseY = useTransform(smoothMouseY, [-0.5, 0.5], [9, -9]);

  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 55]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);
  const topCardParallaxY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  const bottomCardParallaxY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    rawMouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawMouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleHeroPointerLeave = () => {
    rawMouseX.set(0);
    rawMouseY.set(0);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handleHeroPointerMove}
      onPointerLeave={handleHeroPointerLeave}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-28 pb-14 px-4 sm:px-8 bg-[#09090B]"
    >
      {/* 2-Layer Parallax Window Scene */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none"
      >
        {/* Back Layer: Sunlit College Campus Exterior */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: bgY, scale: bgScale, x: bgMouseX, translateY: bgMouseY }
          }
          className="absolute inset-0 scale-105 will-change-transform"
        >
          <motion.img
            src="images/hero-campus-bg.jpg"
            alt="Sunlit contemporary college campus exterior"
            onLoad={() => setLoadedCount((c) => c + 1)}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.04 }}
            animate={
              isSceneReady
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 1.04 }
            }
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Front Layer: Library Interior, Student & Window Frames (Transparent Panes) */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: fgY, scale: fgScale, x: fgMouseX, translateY: fgMouseY }
          }
          className="absolute inset-0 scale-105 will-change-transform"
        >
          <motion.img
            src="images/hero-foreground.png"
            alt="Library study desk, student, and architectural window frames"
            onLoad={() => setLoadedCount((c) => c + 1)}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
            animate={
              isSceneReady
                ? { opacity: 1, scale: 1 }
                : { opacity: 0, scale: 1.03 }
            }
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="w-full h-full object-cover object-center"
          />
        </motion.div>

        {/* Soft Neutral Readability Scrim (keeps colors vivid while lifting headline contrast) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 58% 40% at 50% 44%, rgba(9, 9, 11, 0.22) 0%, transparent 100%), linear-gradient(180deg, rgba(9, 9, 11, 0.14) 0%, rgba(9, 9, 11, 0.04) 45%, rgba(9, 9, 11, 0.30) 100%)',
          }}
        />
      </div>

      {/* Main Centerpiece: Individually Interactive 3D Cards + Parallax Headline */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
        {/* Left Column: 2 Identically Sized 3D Cards */}
        <div
          className="hidden lg:flex lg:col-span-3 relative z-20 flex-col items-start gap-14 xl:gap-16"
          style={{ perspective: '1000px' }}
        >
          {/* Top-Left Card: Cumulative Grade */}
          <Floating3DCard
            baseRotateY={18}
            parallaxY={topCardParallaxY}
            entryX={-460}
            entryY={-220}
            entryDelay={0}
            isReady={isSceneReady}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <Award className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Cumulative Grade</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                8.84
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#10B981]">
                <TrendingUp className="w-3 h-3" />
                +0.42
              </span>
            </div>

            <svg
              viewBox="0 0 200 40"
              className="w-full h-10 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="heroTealFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 32 C28 30, 44 22, 72 24 C100 26, 118 15, 146 13 C168 11, 184 6, 200 4 L200 40 L0 40 Z"
                fill="url(#heroTealFill)"
              />
              <path
                d="M0 32 C28 30, 44 22, 72 24 C100 26, 118 15, 146 13 C168 11, 184 6, 200 4"
                fill="none"
                stroke="#10B981"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="200" cy="4" r="3" fill="#F8FAFC" />
            </svg>
          </Floating3DCard>

          {/* Bottom-Left Card: Fee Collection */}
          <Floating3DCard
            baseRotateY={18}
            parallaxY={bottomCardParallaxY}
            entryX={-480}
            entryY={240}
            entryDelay={0.08}
            isReady={isSceneReady}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <CreditCard className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Fee Collection</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                94.2%
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#10B981]">
                <CheckCircle2 className="w-3 h-3" />
                On Track
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-sm bg-white/15 overflow-hidden">
                <div className="h-full w-[94.2%] bg-[#10B981] rounded-sm" />
              </div>
              <div className="flex justify-between text-[10px] text-white/60">
                <span>Cleared</span>
                <span>Pending</span>
              </div>
            </div>
          </Floating3DCard>
        </div>

        {/* Layer 2: Center Hero Typography (Plus Jakarta Sans + Instrument Serif) */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: headlineY, opacity: headlineOpacity }
          }
          className="lg:col-span-6 relative z-10 pointer-events-none text-center lg:-mt-14"
        >
          <h1 className="font-hero-display text-4xl sm:text-[46px] lg:text-[46px] xl:text-[54px] font-bold tracking-tight text-[#F8FAFC] leading-[1.08] drop-shadow-[0_2px_18px_rgba(0,0,0,0.45)]">
            <span className="block overflow-hidden pb-1">
              <motion.span
                initial={prefersReducedMotion ? false : { y: '110%', opacity: 0 }}
                animate={
                  isSceneReady
                    ? { y: '0%', opacity: 1 }
                    : { y: '110%', opacity: 0 }
                }
                transition={{ duration: 0.72, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="block lg:whitespace-nowrap"
              >
                Run Your Entire Campus,
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-2 mt-1">
              <motion.span
                initial={prefersReducedMotion ? false : { y: '110%', opacity: 0 }}
                animate={
                  isSceneReady
                    ? { y: '0%', opacity: 1 }
                    : { y: '110%', opacity: 0 }
                }
                transition={{ duration: 0.75, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className="font-serif-editorial italic font-normal text-[#D9FF43] text-[1.16em] tracking-normal block lg:whitespace-nowrap"
              >
                From One Clear Desk.
              </motion.span>
            </span>
          </h1>

          {/* Compact CTA for mobile/tablet where 3D side cards are hidden */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={
              isSceneReady
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 12 }
            }
            transition={{ duration: 0.6, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex lg:hidden items-center justify-center gap-3 pointer-events-auto"
          >
            <a
              href="#erp-preview"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#064E3B] hover:bg-[#053E2F] text-[#F8FAFC] text-sm font-semibold border border-[#10B981]/35 shadow-lg transition-colors"
            >
              <span>Explore Live Desk</span>
            </a>
            <a
              href="#final-cta"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl hero-glass-panel text-[#F8FAFC] text-sm font-semibold transition-colors"
            >
              <span>Book a Demo</span>
            </a>
          </motion.div>
        </motion.div>

        {/* Right Column: 2 Identically Sized 3D Cards */}
        <div
          className="hidden lg:flex lg:col-span-3 relative z-20 flex-col items-end gap-14 xl:gap-16"
          style={{ perspective: '1000px' }}
        >
          {/* Top-Right Card: Today's Attendance */}
          <Floating3DCard
            baseRotateY={-18}
            parallaxY={topCardParallaxY}
            entryX={460}
            entryY={-220}
            entryDelay={0.05}
            isReady={isSceneReady}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Today&apos;s Attendance</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                96.4%
              </span>
              <span className="text-[11px] font-semibold text-[#10B981]">
                +0.5%
              </span>
            </div>

            <div
              className="h-10 flex items-end justify-between gap-1"
              aria-hidden="true"
            >
              {ATTENDANCE_BARS.map((height, i) => (
                <div
                  key={i}
                  className="w-2.5 rounded-t-sm transition-all duration-300"
                  style={{
                    height: `${height}%`,
                    background:
                      i === ATTENDANCE_BARS.length - 1
                        ? '#10B981'
                        : i % 3 === 0
                          ? 'rgba(16, 185, 129, 0.48)'
                          : 'rgba(248, 250, 252, 0.36)',
                  }}
                />
              ))}
            </div>
          </Floating3DCard>

          {/* Bottom-Right Card: Active Classes */}
          <Floating3DCard
            baseRotateY={-18}
            parallaxY={bottomCardParallaxY}
            entryX={480}
            entryY={240}
            entryDelay={0.14}
            isReady={isSceneReady}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Active Classes</span>
              </div>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                38/38
              </span>
              <span className="text-[11px] font-medium text-white/70">
                Rooms Synced
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {['08:15', '09:05', '10:05'].map((time, idx) => (
                <div
                  key={time}
                  className={`px-2 py-1 rounded-md text-center text-[10px] font-medium tabular-nums border ${idx === 1
                    ? 'bg-[#10B981]/35 border-[#10B981]/45 text-[#F8FAFC]'
                    : 'bg-white/10 border-white/10 text-white/75'
                    }`}
                >
                  {time}
                </div>
              ))}
            </div>
          </Floating3DCard>
        </div>
      </div>

      {/* Soft Forest Green Bottom Fade into Section 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 9, 11, 0) 0%, rgba(9, 9, 11, 0.72) 55%, #09090B 100%)',
        }}
      />
    </section>
  );
};
