import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { ShaderBackground } from './ui/saddu';
import { DottedGlobe } from './ui/DottedGlobe';
import { TeamLanyardRail, type LanyardMember } from './ui/team-lanyard-rail';

interface AboutUsPageProps {
  onBackHome: () => void;
}

const TEAM_MEMBERS: LanyardMember[] = [
  {
    id: 'hasan',
    name: 'Hasan',
    role: 'LDOI',
    team: 'LDOI · Core Team',
    tone: 1,
    image: '',
    bio: 'Simplify complexity. Engineer possibilities — building connected software and hardware systems at LDOI.',
    tags: ['LDOI', 'Engineering'],
  },
  {
    id: 'aathavan',
    name: 'Aathavan',
    role: 'LDOI',
    team: 'LDOI · Core Team',
    tone: 2,
    image: '',
    bio: 'Focused on reliable, purposeful systems designed around the people who use them every day.',
    tags: ['LDOI', 'Systems'],
  },
  {
    id: 'allen',
    name: 'Allen',
    role: 'LDOI',
    team: 'LDOI · Core Team',
    tone: 3,
    image: '',
    bio: 'Engineering precision in every detail across LDOI cloud platforms and connected devices.',
    tags: ['LDOI', 'Product'],
  },
  {
    id: 'harshath',
    name: 'Harshath',
    role: 'LDOI',
    team: 'LDOI · Core Team',
    tone: 4,
    image: '',
    bio: 'Turning complex operational challenges into simple, dependable experiences.',
    tags: ['LDOI', 'Operations'],
  },
];

interface ScrollRevealCellProps {
  progress: MotionValue<number>;
  range: [number, number];
  reducedMotion: boolean;
  className: string;
  children: React.ReactNode;
}

const ScrollRevealCell: React.FC<ScrollRevealCellProps> = ({
  progress,
  range,
  reducedMotion,
  className,
  children,
}) => {
  const opacity = useTransform(progress, range, [0, 1]);
  const y = useTransform(progress, range, [26, 0]);
  const scale = useTransform(progress, range, [0.96, 1]);

  return (
    <motion.div
      style={reducedMotion ? undefined : { opacity, y, scale }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const AboutUsPage: React.FC<AboutUsPageProps> = ({
  onBackHome,
}) => {
  const prefersReducedMotion = !!useReducedMotion();
  const bentoRef = useRef<HTMLElement>(null);

  const { scrollYProgress: bentoProgress } = useScroll({
    target: bentoRef,
    offset: ['start 0.65', 'end end'],
  });

  const prismY = useTransform(bentoProgress, [0, 1], [18, -18]);
  const raysRotate = useTransform(bentoProgress, [0, 1], [0, 45]);
  const emblemScale = useTransform(bentoProgress, [0, 0.5, 1], [0.92, 1.06, 0.94]);
  const tunnelScale = useTransform(bentoProgress, [0, 0.5, 1], [0.94, 1.06, 0.96]);

  return (
    <div
      className="bg-[#F4F5F7] text-[#181716]"
      style={
        {
          '--color-background': '#F4F5F7',
          '--color-card': '#FFFFFF',
          '--color-muted': '#EAECEF',
          '--color-muted-foreground': '#52525B',
        } as React.CSSProperties
      }
    >
      {/* HERO / COMPANY INTRO (FULL SCREEN) */}
      <section className="relative min-h-[100svh] flex items-center overflow-hidden pt-28 pb-16 px-5 sm:px-8 border-b border-[#181716]/10 bg-[#F4F5F7]">
        <div className="pointer-events-none absolute inset-0 opacity-[0.14] grayscale">
          <ShaderBackground className="w-full h-full" />
        </div>

        <div className="relative z-10 max-w-7xl w-full mx-auto space-y-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F3A34] hover:text-[#F26422] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-4"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                <span className="w-2 h-2 rounded-full bg-[#F26422]" />
                About LDOI
              </span>
              <h1 className="font-hero-display text-4xl sm:text-5xl lg:text-[58px] font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]">
                <span className="block">Simplify complexity.</span>
                <span className="block font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                  Engineer possibilities.
                </span>
              </h1>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-base sm:text-[17px] text-[#52525B] leading-relaxed">
                LDOI is a software and hardware engineering company building
                connected systems for modern institutions and businesses—from
                multi-portal School ERP and rapid POS billing to RFID,
                biometric, and automated edge devices.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FULL-SCREEN DARK OBSIDIAN & ORANGE ARCHITECTURAL HAIRLINE BENTO (SCROLL-TO-REVEAL ONE BY ONE) */}
      <section
        ref={bentoRef}
        className="relative w-full lg:h-[230svh] bg-[#161514] text-white border-y border-white/12"
      >
        {/* Sticky 3-Row x 4-Column Full-Screen Architectural Hairline Bento Matrix */}
        <div className="lg:sticky lg:top-0 w-full min-h-[100svh] lg:h-[100svh] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-3">
          {/* ROW 1, COL 1: Precision in Every Detail */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.04, 0.14]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#161514] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 md:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 18%, rgba(242, 100, 34, 0.22), transparent 56%), radial-gradient(circle at 82% 58%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-hero-display text-lg font-semibold tracking-tight text-white">
                Precision in Every Detail
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Built on attention to detail, thoughtful design, and uncompromising quality.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 1, COL 2: Reliability Above All */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.13, 0.23]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1B1918] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(242, 100, 34, 0.16), transparent 62%), radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.03), transparent 55%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-hero-display text-lg font-semibold tracking-tight text-white">
                Reliability Above All
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Systems people depend on — prioritising consistency, security, and long-term performance.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 1, COL 3–4 (2 cols): Built to Make an Impact + Scroll-Scaled Emblem */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.22, 0.32]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#161514] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(242, 100, 34, 0.26), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { scale: emblemScale }}
              className="pointer-events-none absolute right-8 top-1/2 -translate-y-1/2 w-28 h-28 rounded-full border border-white/15 flex items-center justify-center"
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center"
                style={{
                  background:
                    'radial-gradient(circle at 75% 35%, rgba(242, 100, 34, 0.35), transparent 58%), radial-gradient(circle at 25% 75%, rgba(255, 255, 255, 0.08), transparent 55%)',
                }}
              >
                <div className="w-18 h-18 rounded-full border border-white/20 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#F26422] shadow-[0_0_16px_rgba(242,100,34,0.9)]" />
                </div>
              </div>
            </motion.div>

            <div className="relative z-10 max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-hero-display text-xl font-bold tracking-tight text-white">
                Built to Make an Impact
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                We measure success by the meaningful difference our solutions make in everyday operations.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 2, COL 1: Innovation with Purpose + Radial Starburst */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.31, 0.41]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1B1918] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 md:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(242, 100, 34, 0.16), transparent 62%)',
              }}
            />
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 160 160"
              style={prefersReducedMotion ? undefined : { rotate: raysRotate }}
              className="pointer-events-none absolute inset-0 w-full h-full opacity-35"
            >
              <defs>
                <radialGradient id="rayDarkFade" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
                  <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
                </radialGradient>
              </defs>
              {Array.from({ length: 36 }).map((_, i) => {
                const angle = (i * 10 * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1="80"
                    y1="80"
                    x2={80 + Math.cos(angle) * 78}
                    y2={80 + Math.sin(angle) * 78}
                    stroke="url(#rayDarkFade)"
                    strokeWidth="0.7"
                  />
                );
              })}
            </motion.svg>

            <div className="relative z-10 space-y-1.5">
              <h3 className="font-hero-display text-lg font-semibold tracking-tight text-white">
                Innovation with Purpose
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                New technologies applied to solve real-world problems, not simply to follow trends.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 2, COL 2–3 (2 cols): OUR VISION (Dark Anchor) + Soft Orange Glow + Rotating Dotted Globe */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.40, 0.50]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#161514] text-white p-7 sm:p-8 lg:p-9 flex flex-col justify-between border-b border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(242, 100, 34, 0.28), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44 opacity-95"
            >
              <DottedGlobe variant="dark" className="w-full h-full block" />
            </div>
            <span className="relative z-10 inline-flex items-center gap-2.5 font-mono text-sm sm:text-base font-bold uppercase tracking-[0.16em] text-[#F26422]">
              <span className="w-2 h-2 rounded-full bg-[#F26422]" />
              Our Vision
            </span>
            <div className="relative z-10 max-w-sm sm:max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-hero-display text-2xl sm:text-[26px] font-bold tracking-tight text-white leading-tight">
                Connected, intelligent systems for{' '}
                <span className="font-serif-editorial italic font-normal text-[#F26422]">
                  how the world works.
                </span>
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                To build a future powered by connected, intelligent systems that redefine how the world works.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 2, COL 4: People at the Centre */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.49, 0.59]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1B1918] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 80% 20%, rgba(242, 100, 34, 0.2), transparent 58%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-hero-display text-lg font-semibold tracking-tight text-white">
                People at the Centre
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Designed around the people who use our systems — intuitive, accessible, and meaningful.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 3, COL 1–2 (2 cols): OUR MISSION (Dark Anchor) + Soft Orange Glow + Animated Prism */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.58, 0.68]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#161514] text-white p-7 sm:p-8 lg:p-9 flex flex-col justify-between border-b lg:border-b-0 border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(242, 100, 34, 0.28), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { y: prismY }}
              className="pointer-events-none absolute right-2 sm:right-4 top-3 bottom-3 w-44 sm:w-52 flex items-center justify-end"
            >
              <motion.svg
                viewBox="0 0 220 140"
                className="w-full h-full"
                animate={prefersReducedMotion ? undefined : { y: [-2, 2, -2] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <defs>
                  <linearGradient id="prismDarkL" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.2" />
                    <stop offset="100%" stopColor="#161514" stopOpacity="0.85" />
                  </linearGradient>
                  <linearGradient id="prismDarkR" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#F26422" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#161514" stopOpacity="0.9" />
                  </linearGradient>
                </defs>
                <polygon points="118,12 72,62 118,86" fill="url(#prismDarkL)" stroke="rgba(255,255,255,0.34)" strokeWidth="0.9" />
                <polygon points="118,12 164,62 118,86" fill="url(#prismDarkR)" stroke="rgba(255,255,255,0.34)" strokeWidth="0.9" />
                <line x1="118" y1="12" x2="118" y2="86" stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" />
                <polyline points="72,74 118,98 164,74 218,74" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
                <polyline points="72,86 118,110 164,86 218,86" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
                <polyline points="72,98 118,122 164,98 218,98" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="0.8" />
                <motion.circle
                  cy="74"
                  r="2.6"
                  fill="#F26422"
                  animate={prefersReducedMotion ? { cx: 190 } : { cx: [164, 214, 164] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.circle
                  cy="86"
                  r="2.4"
                  fill="#F26422"
                  animate={prefersReducedMotion ? { cx: 180 } : { cx: [214, 164, 214] }}
                  transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
                />
                <circle cx="118" cy="122" r="2.2" fill="#F26422" />
              </motion.svg>
            </motion.div>

            <span className="relative z-10 inline-flex items-center gap-2.5 font-mono text-sm sm:text-base font-bold uppercase tracking-[0.16em] text-[#F26422]">
              <span className="w-2 h-2 rounded-full bg-[#F26422]" />
              Our Mission
            </span>
            <div className="relative z-10 max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-hero-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                Simplify complexity. Engineer possibilities.
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                We turn complex challenges into simple, reliable systems through purposeful software and engineering.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 3, COL 3: Integrity in Every Action */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.67, 0.77]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1B1918] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b md:border-b-0 md:border-r border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 100%, rgba(242, 100, 34, 0.16), transparent 62%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-hero-display text-lg font-semibold tracking-tight text-white">
                Integrity in Every Action
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Transparency, honesty, and accountability in every relationship and commitment.
              </p>
            </div>
          </ScrollRevealCell>

          {/* ROW 3, COL 4: Scroll-Linked Architectural Wireframe Perspective Tunnel */}
          <ScrollRevealCell
            progress={bentoProgress}
            range={[0.76, 0.86]}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#161514] p-7 sm:p-8 lg:p-9"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 85%, rgba(242, 100, 34, 0.24), transparent 54%), radial-gradient(circle at 82% 20%, rgba(255, 255, 255, 0.06), transparent 52%)',
              }}
            />
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 200 160"
              style={prefersReducedMotion ? undefined : { scale: tunnelScale }}
              className="pointer-events-none absolute inset-0 w-full h-full text-white/25"
            >
              <rect x="24" y="16" width="152" height="128" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <rect x="58" y="44" width="84" height="72" fill="none" stroke="currentColor" strokeWidth="0.8" />
              <line x1="24" y1="16" x2="58" y2="44" stroke="currentColor" strokeWidth="0.8" />
              <line x1="176" y1="16" x2="142" y2="44" stroke="currentColor" strokeWidth="0.8" />
              <line x1="24" y1="144" x2="58" y2="116" stroke="currentColor" strokeWidth="0.8" />
              <line x1="176" y1="144" x2="142" y2="116" stroke="currentColor" strokeWidth="0.8" />
              <line x1="100" y1="0" x2="100" y2="44" stroke="currentColor" strokeWidth="0.6" />
              <line x1="100" y1="116" x2="100" y2="160" stroke="currentColor" strokeWidth="0.6" />
              <line x1="0" y1="80" x2="58" y2="80" stroke="currentColor" strokeWidth="0.6" />
              <line x1="142" y1="80" x2="200" y2="80" stroke="currentColor" strokeWidth="0.6" />
              <circle cx="58" cy="44" r="2.2" fill="#F26422" />
              <circle cx="142" cy="116" r="2.2" fill="#F26422" />
            </motion.svg>
          </ScrollRevealCell>
        </div>
      </section>

      {/* OUR TEAM: INTERACTIVE LANYARD RAIL */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <TeamLanyardRail
          items={TEAM_MEMBERS}
          eyebrow="Our Team · Four People"
          heading="The people behind LDOI."
          caption="Brush along the rail, pull a badge down, or click to flip it."
          autoplay={!prefersReducedMotion}
          className="py-10 sm:py-14"
        />
      </motion.div>
    </div>
  );
};
