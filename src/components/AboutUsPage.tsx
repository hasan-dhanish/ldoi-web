import React, { useEffect, useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { DottedGlobe } from './ui/DottedGlobe';
import { TeamLanyardRail, type LanyardMember } from './ui/team-lanyard-rail';
import { WhatWeDoSection } from './WhatWeDoSection';

interface AboutUsPageProps {
  onBackHome?: () => void;
}

const TEAM_MEMBERS: LanyardMember[] = [
  {
    id: 'hasan',
    name: 'Hasan',
    role: 'Elldo Tech',
    team: 'Elldo Tech · Core Team',
    tone: 1,
    image: '',
    bio: 'Simplify complexity. Engineer possibilities — building connected software and hardware systems at Elldo Tech.',
    tags: ['Elldo Tech', 'Engineering'],
  },
  {
    id: 'aathavan',
    name: 'Aathavan',
    role: 'Elldo Tech',
    team: 'Elldo Tech · Core Team',
    tone: 2,
    image: '',
    bio: 'Focused on reliable, purposeful systems designed around the people who use them every day.',
    tags: ['Elldo Tech', 'Systems'],
  },
  {
    id: 'allen',
    name: 'Allen',
    role: 'Elldo Tech',
    team: 'Elldo Tech · Core Team',
    tone: 3,
    image: '',
    bio: 'Engineering precision in every detail across Elldo Tech cloud platforms and connected devices.',
    tags: ['Elldo Tech', 'Product'],
  },
  {
    id: 'harshath',
    name: 'Harshath',
    role: 'Elldo Tech',
    team: 'Elldo Tech · Core Team',
    tone: 4,
    image: '',
    bio: 'Turning complex operational challenges into simple, dependable experiences.',
    tags: ['Elldo Tech', 'Operations'],
  },
];

interface ZoomOutCellProps {
  index: number;
  reducedMotion: boolean;
  className: string;
  children: React.ReactNode;
}

const ZoomOutCell: React.FC<ZoomOutCellProps> = ({
  index,
  reducedMotion,
  className,
  children,
}) => (
  <motion.div
    initial={reducedMotion ? false : { opacity: 0, scale: 1.24 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{
      duration: 0.48,
      delay: index * 0.2,
      ease: [0.22, 1, 0.36, 1],
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const AboutUsPage: React.FC<AboutUsPageProps> = () => {
  const prefersReducedMotion = !!useReducedMotion();
  const bentoRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prev = document.title;
    document.title = 'About Us | Elldo Tech';
    return () => {
      document.title = prev;
    };
  }, []);

  const { scrollYProgress: bentoProgress } = useScroll({
    target: bentoRef,
    offset: ['start start', 'end start'],
  });

  const prismY = useTransform(bentoProgress, [0, 1], [0, -24]);
  const raysRotate = useTransform(bentoProgress, [0, 1], [0, 40]);
  const emblemScale = useTransform(bentoProgress, [0, 1], [1, 1.08]);
  const tunnelScale = useTransform(bentoProgress, [0, 1], [1, 1.08]);

  return (
    <div
      className="bg-[#E5E8CE] text-[#1E261D]"
      style={
        {
          '--color-background': '#E5E8CE',
          '--color-card': '#EEF0DC',
          '--color-muted': '#D6DAB8',
          '--color-muted-foreground': '#3F4A3D',
        } as React.CSSProperties
      }
    >
      {/* HERO SECTION: FULL-SCREEN DEEP FOREST & SAGE BENTO (ZOOM-OUT ENTRANCE) */}
      <section
        ref={bentoRef}
        className="relative w-full min-h-[100svh] lg:h-[100svh] bg-[#1E261D] text-[#E5E8CE] border-b border-[#E5E8CE]/12 overflow-hidden"
      >
        {/* Floating "About Us" Title */}
        <h1 className="pointer-events-none absolute top-16 sm:top-[68px] left-7 sm:left-8 lg:left-9 z-20 font-poster-block uppercase tracking-[0.04em] text-xl sm:text-2xl text-[#E5E8CE] flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#789575]" />
          <span>
            About{' '}
            <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#93AF90]">
              Us
            </span>
          </span>
        </h1>

        {/* 3-Row x 4-Column Full-Screen Architectural Hairline Bento Matrix */}
        <div className="w-full min-h-[100svh] lg:h-[100svh] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-3">
          {/* ROW 1, COL 1: Precision in Every Detail */}
          <ZoomOutCell
            index={0}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1E261D] pt-32 sm:pt-36 p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 md:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 18%, rgba(120, 149, 117, 0.22), transparent 56%), radial-gradient(circle at 82% 58%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#E5E8CE]">
                Precision in Every Detail
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Built on attention to detail, thoughtful design, and uncompromising quality.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 1, COL 2: Reliability Above All */}
          <ZoomOutCell
            index={1}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#243023] pt-32 sm:pt-36 p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 0%, rgba(120, 149, 117, 0.16), transparent 62%), radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.03), transparent 55%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#E5E8CE]">
                Reliability Above All
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Systems people depend on — prioritising consistency, security, and long-term performance.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 1, COL 3–4 (2 cols): Built to Make an Impact + Scroll-Scaled Emblem */}
          <ZoomOutCell
            index={2}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#1E261D] pt-32 sm:pt-36 p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(120, 149, 117, 0.26), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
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
                    'radial-gradient(circle at 75% 35%, rgba(120, 149, 117, 0.35), transparent 58%), radial-gradient(circle at 25% 75%, rgba(255, 255, 255, 0.08), transparent 55%)',
                }}
              >
                <div className="w-18 h-18 rounded-full border border-white/20 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#93AF90] shadow-[0_0_16px_rgba(120, 149, 117,0.9)]" />
                </div>
              </div>
            </motion.div>

            <div className="relative z-10 max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-xl sm:text-2xl text-[#E5E8CE]">
                Built to Make an Impact
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                We measure success by the meaningful difference our solutions make in everyday operations.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 2, COL 1: Innovation with Purpose + Radial Starburst */}
          <ZoomOutCell
            index={3}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#243023] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12 md:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 45%, rgba(120, 149, 117, 0.16), transparent 62%)',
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
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#E5E8CE]">
                Innovation with Purpose
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                New technologies applied to solve real-world problems, not simply to follow trends.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 2, COL 2–3 (2 cols): OUR VISION (Dark Anchor) + Soft Orange Glow + Rotating Dotted Globe */}
          <ZoomOutCell
            index={4}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#1E261D] text-white p-7 sm:p-8 lg:p-9 flex flex-col justify-between border-b border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(120, 149, 117, 0.28), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44 opacity-95"
            >
              <DottedGlobe variant="dark" className="w-full h-full block" />
            </div>
            <span className="relative z-10 inline-flex items-center gap-2.5 font-mono text-sm sm:text-base font-bold uppercase tracking-[0.16em] text-[#93AF90]">
              <span className="w-2 h-2 rounded-full bg-[#93AF90]" />
              Our Vision
            </span>
            <div className="relative z-10 max-w-sm sm:max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-2xl sm:text-[26px] text-[#E5E8CE] leading-tight">
                Connected, intelligent systems for{' '}
                <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#93AF90]">
                  how the world works.
                </span>
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                To build a future powered by connected, intelligent systems that redefine how the world works.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 2, COL 4: People at the Centre */}
          <ZoomOutCell
            index={5}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#243023] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 80% 20%, rgba(120, 149, 117, 0.2), transparent 58%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#E5E8CE]">
                People at the Centre
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Designed around the people who use our systems — intuitive, accessible, and meaningful.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 3, COL 1–2 (2 cols): OUR MISSION (Dark Anchor) + Soft Orange Glow + Animated Prism */}
          <ZoomOutCell
            index={6}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark md:col-span-2 relative overflow-hidden bg-[#1E261D] text-white p-7 sm:p-8 lg:p-9 flex flex-col justify-between border-b lg:border-b-0 border-white/12 lg:border-r"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 86% 52%, rgba(120, 149, 117, 0.28), transparent 56%), radial-gradient(ellipse at 20% 25%, rgba(255, 255, 255, 0.05), transparent 55%)',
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
                    <stop offset="100%" stopColor="#1E261D" stopOpacity="0.85" />
                  </linearGradient>
                  <linearGradient id="prismDarkR" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#93AF90" stopOpacity="0.58" />
                    <stop offset="100%" stopColor="#1E261D" stopOpacity="0.9" />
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
                  fill="#93AF90"
                  animate={prefersReducedMotion ? { cx: 190 } : { cx: [164, 214, 164] }}
                  transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.circle
                  cy="86"
                  r="2.4"
                  fill="#93AF90"
                  animate={prefersReducedMotion ? { cx: 180 } : { cx: [214, 164, 214] }}
                  transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
                />
                <circle cx="118" cy="122" r="2.2" fill="#93AF90" />
              </motion.svg>
            </motion.div>

            <span className="relative z-10 inline-flex items-center gap-2.5 font-mono text-sm sm:text-base font-bold uppercase tracking-[0.16em] text-[#93AF90]">
              <span className="w-2 h-2 rounded-full bg-[#93AF90]" />
              Our Mission
            </span>
            <div className="relative z-10 max-w-md pr-20 sm:pr-32 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-xl sm:text-2xl text-[#E5E8CE]">
                Simplify complexity.{' '}
                <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#93AF90]">
                  Engineer possibilities.
                </span>
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                We turn complex challenges into simple, reliable systems through purposeful software and engineering.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 3, COL 3: Integrity in Every Action */}
          <ZoomOutCell
            index={7}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#243023] p-7 sm:p-8 lg:p-9 flex flex-col justify-end border-b md:border-b-0 md:border-r border-white/12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 100%, rgba(120, 149, 117, 0.16), transparent 62%)',
              }}
            />
            <div className="relative z-10 space-y-1.5">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#E5E8CE]">
                Integrity in Every Action
              </h3>
              <p className="text-xs sm:text-[13px] text-white/70 leading-relaxed">
                Transparency, honesty, and accountability in every relationship and commitment.
              </p>
            </div>
          </ZoomOutCell>

          {/* ROW 3, COL 4: Scroll-Linked Architectural Wireframe Perspective Tunnel */}
          <ZoomOutCell
            index={8}
            reducedMotion={prefersReducedMotion}
            className="grain-card grain-card-dark relative overflow-hidden bg-[#1E261D] p-7 sm:p-8 lg:p-9"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 22% 85%, rgba(120, 149, 117, 0.24), transparent 54%), radial-gradient(circle at 82% 20%, rgba(255, 255, 255, 0.06), transparent 52%)',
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
              <circle cx="58" cy="44" r="2.2" fill="#93AF90" />
              <circle cx="142" cy="116" r="2.2" fill="#93AF90" />
            </motion.svg>
          </ZoomOutCell>
        </div>
      </section>

      {/* WHAT WE DO: SCROLL-ANIMATED STEP-BY-STEP PROCESS */}
      <WhatWeDoSection />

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
          heading="The people behind Elldo Tech."
          caption="Brush along the rail, pull a badge down, or click to flip it."
          autoplay={!prefersReducedMotion}
          className="py-10 sm:py-14"
        />
      </motion.div>
    </div>
  );
};
