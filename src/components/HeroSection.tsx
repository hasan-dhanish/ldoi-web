import React, { useRef } from 'react';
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
  children: React.ReactNode;
}

const Floating3DCard: React.FC<Floating3DCardProps> = ({
  baseRotateY,
  parallaxY,
  children,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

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

  const glareBg = useMotionTemplate`radial-gradient(circle at ${spotX}% ${spotY}%, rgba(45, 212, 191, 0.22) 0%, rgba(255, 255, 255, 0.12) 35%, transparent 70%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    localX.set(nx);
    localY.set(ny);
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const handlePointerLeave = () => {
    localX.set(0);
    localY.set(0);
    spotX.set(50);
    spotY.set(50);
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={
        prefersReducedMotion
          ? { transform: `rotateY(${baseRotateY}deg)` }
          : {
              y: parallaxY,
              rotateY,
              rotateX,
              transformStyle: 'preserve-3d',
            }
      }
      whileHover={prefersReducedMotion ? undefined : { scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="hero-glass-panel rounded-2xl p-4 text-white w-[245px] h-[152px] flex flex-col justify-between relative cursor-pointer shadow-[0_28px_55px_-14px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.22)_inset]"
    >
      {/* Dynamic Per-Card Specular Spotlight */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { background: glareBg }}
        className="pointer-events-none absolute inset-0 rounded-2xl"
      />
      {/* Content lifted in Z-space */}
      <div
        className="relative z-10 h-full flex flex-col justify-between"
        style={{ transform: 'translateZ(20px)' }}
      >
        {children}
      </div>
    </motion.div>
  );
};

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Multi-layer scroll parallax
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.12]);
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, 55]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.25]);
  const topCardParallaxY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  const bottomCardParallaxY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-28 pb-14 px-4 sm:px-8 bg-[#092A2A]"
    >
      {/* Layer 1: Full-Screen Cinematic Campus Window Photography (Slow Parallax) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 overflow-hidden pointer-events-none"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { y: bgY, scale: bgScale }}
          className="absolute inset-0 scale-105 will-change-transform"
        >
          <img
            src="images/hero-campus.jpg"
            alt="View from inside a modern school library looking out at a sunlit contemporary campus"
            className="w-full h-full object-cover object-center"
          />
          {/* Subtle Deep Teal atmospheric scrims for crisp readability */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(9, 42, 42, 0.54) 0%, rgba(9, 42, 42, 0.28) 45%, rgba(9, 42, 42, 0.72) 82%, rgba(9, 42, 42, 0.92) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(9, 42, 42, 0.36) 0%, transparent 65%)',
            }}
          />
        </motion.div>
      </div>

      {/* Main Centerpiece: Individually Interactive 3D Cards + Parallax Headline */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-6 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
        {/* Left Column: 2 Identically Sized 3D Cards */}
        <div
          className="hidden lg:flex lg:col-span-3 flex-col items-start gap-14 xl:gap-16"
          style={{ perspective: '1000px' }}
        >
          {/* Top-Left Card: Cumulative Grade */}
          <Floating3DCard baseRotateY={18} parallaxY={topCardParallaxY}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <Award className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>Cumulative Grade</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-white/55">
                Term 2
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                8.84
              </span>
              <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#2DD4BF]">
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
                  <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#14B8A6" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 32 C28 30, 44 22, 72 24 C100 26, 118 15, 146 13 C168 11, 184 6, 200 4 L200 40 L0 40 Z"
                fill="url(#heroTealFill)"
              />
              <path
                d="M0 32 C28 30, 44 22, 72 24 C100 26, 118 15, 146 13 C168 11, 184 6, 200 4"
                fill="none"
                stroke="#2DD4BF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="200" cy="4" r="3" fill="#ffffff" />
            </svg>
          </Floating3DCard>

          {/* Bottom-Left Card: Fee Collection */}
          <Floating3DCard baseRotateY={18} parallaxY={bottomCardParallaxY}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <CreditCard className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>Fee Collection</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-white/55">
                Term 2
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                94.2%
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2DD4BF]">
                <CheckCircle2 className="w-3 h-3" />
                On Track
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="h-2 w-full rounded-sm bg-white/15 overflow-hidden flex gap-0.5">
                <div className="h-full w-[78%] bg-[#2DD4BF] rounded-sm" />
                <div className="h-full w-[16%] bg-[#14B8A6]/60 rounded-sm" />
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
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 text-center lg:-mt-14"
        >
          <h1 className="font-hero-display text-4xl sm:text-[46px] lg:text-[46px] xl:text-[54px] font-bold tracking-tight text-white leading-[1.08] drop-shadow-sm">
            <span className="block lg:whitespace-nowrap">
              Run Your Entire Campus,
            </span>
            <span className="font-serif-editorial italic font-normal text-[#2DD4BF] text-[1.16em] tracking-normal block mt-1 lg:whitespace-nowrap">
              From One Clear Desk.
            </span>
          </h1>
        </motion.div>

        {/* Right Column: 2 Identically Sized 3D Cards */}
        <div
          className="hidden lg:flex lg:col-span-3 flex-col items-end gap-14 xl:gap-16"
          style={{ perspective: '1000px' }}
        >
          {/* Top-Right Card: Today's Attendance */}
          <Floating3DCard baseRotateY={-18} parallaxY={topCardParallaxY}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <CalendarCheck2 className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>Today&apos;s Attendance</span>
              </div>
              <span className="w-2 h-2 rounded-sm bg-[#A90000]" title="Live indicator" />
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight tabular-nums">
                96.4%
              </span>
              <span className="text-[11px] font-semibold text-[#2DD4BF]">
                +0.5%
              </span>
            </div>

            <div
              className="h-10 flex items-end justify-between gap-1.5"
              aria-hidden="true"
            >
              {ATTENDANCE_BARS.map((height, i) => (
                <div
                  key={i}
                  className="w-1.5 rounded-t-sm transition-all duration-300"
                  style={{
                    height: `${height}%`,
                    background:
                      i === ATTENDANCE_BARS.length - 1
                        ? '#2DD4BF'
                        : i % 3 === 0
                        ? 'rgba(45, 212, 191, 0.48)'
                        : 'rgba(255, 255, 255, 0.36)',
                  }}
                />
              ))}
            </div>
          </Floating3DCard>

          {/* Bottom-Right Card: Active Classes */}
          <Floating3DCard baseRotateY={-18} parallaxY={bottomCardParallaxY}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white/85 text-[12px] font-medium">
                <Clock className="w-3.5 h-3.5 text-[#2DD4BF]" />
                <span>Active Classes</span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-[#2DD4BF]">
                Live
              </span>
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
                  className={`px-2 py-1 rounded-md text-center text-[10px] font-medium tabular-nums border ${
                    idx === 1
                      ? 'bg-[#14B8A6]/25 border-[#2DD4BF]/40 text-[#2DD4BF]'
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

      {/* Soft Deep Teal Bottom Fade into the Introduction Section */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-24"
        style={{
          background:
            'linear-gradient(180deg, rgba(9, 42, 42, 0) 0%, rgba(9, 42, 42, 0.7) 55%, #092A2A 100%)',
        }}
      />
    </section>
  );
};
