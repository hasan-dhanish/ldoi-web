import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { Cpu, ShieldCheck, Zap } from 'lucide-react';

interface Pillar {
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  highlight: string;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'dark' | 'light' | 'sage';
  scrollRange: [number, number];
  initialRotate: number;
}

const PILLARS: Pillar[] = [
  {
    index: '01',
    eyebrow: 'EFFICIENCY',
    title: 'Built for Everyday Efficiency',
    description:
      'Fast, clutter-free workflows across billing, attendance, and reporting—so your team spends less time fighting tools and more time moving work forward.',
    highlight: 'Zero-bloat interfaces designed for speed',
    icon: Zap,
    tone: 'dark',
    scrollRange: [0.05, 0.65],
    initialRotate: -2.5,
  },
  {
    index: '02',
    eyebrow: 'RELIABILITY',
    title: 'Reliable Under Pressure',
    description:
      'Dependable software paired with responsive edge hardware that keeps running smoothly through rush hours, term openings, and daily operations.',
    highlight: 'Consistent cloud & edge synchronization',
    icon: ShieldCheck,
    tone: 'light',
    scrollRange: [0.18, 0.78],
    initialRotate: 0,
  },
  {
    index: '03',
    eyebrow: 'PRECISION',
    title: 'Every Small Problem Solved',
    description:
      'No bottleneck is too minor. From an awkward counter handoff to a manual spreadsheet check, we spot the friction inside your business and engineer the exact fix.',
    highlight: 'Tailored fixes for overlooked friction',
    icon: Cpu,
    tone: 'sage',
    scrollRange: [0.3, 0.92],
    initialRotate: 2.5,
  },
];

interface PillarCardProps {
  pillar: Pillar;
  progress: MotionValue<number>;
  reducedMotion: boolean | null;
}

const PillarCard: React.FC<PillarCardProps> = ({
  pillar,
  progress,
  reducedMotion,
}) => {
  const Icon = pillar.icon;
  const [start, end] = pillar.scrollRange;

  const y = useTransform(
    progress,
    [start, end],
    reducedMotion ? [0, 0] : [64, 0]
  );
  const scale = useTransform(
    progress,
    [start, end],
    reducedMotion ? [1, 1] : [0.94, 1]
  );
  const rotate = useTransform(
    progress,
    [start, end],
    reducedMotion ? [0, 0] : [pillar.initialRotate, 0]
  );
  const opacity = useTransform(
    progress,
    [start, Math.min(start + 0.25, end)],
    reducedMotion ? [1, 1] : [0, 1]
  );

  const isDark = pillar.tone === 'dark';
  const isSage = pillar.tone === 'sage';

  const cardClass = isDark
    ? 'bg-[#1E261D] text-[#E5E8CE] border-[#1E261D] shadow-[0_24px_54px_rgba(30,38,29,0.2)]'
    : isSage
      ? 'bg-[#D7DEC2] text-[#1E261D] border-[#1E261D]/15 shadow-[0_16px_38px_rgba(30,38,29,0.08)]'
      : 'bg-[#FAFBF2]/90 text-[#1E261D] border-[#1E261D]/14 shadow-[0_16px_38px_rgba(30,38,29,0.06)]';

  const iconWrapClass = isDark
    ? 'bg-[#789575] text-[#1E261D]'
    : 'bg-[#1E261D] text-[#E5E8CE]';

  const indexClass = isDark ? 'text-[#E5E8CE]/12' : 'text-[#1E261D]/10';
  const eyebrowClass = isDark ? 'text-[#789575]' : 'text-[#4E6B4B]';
  const bodyClass = isDark ? 'text-[#E5E8CE]/78' : 'text-[#3F4A3D]';
  const dividerClass = isDark
    ? 'border-[#E5E8CE]/12 text-[#E5E8CE]/85'
    : 'border-[#1E261D]/12 text-[#1E261D]/80';

  return (
    <motion.article
      style={{ y, scale, rotate, opacity }}
      className={`group relative rounded-[24px] border p-6 sm:p-7 flex flex-col justify-between min-h-[260px] lg:min-h-[280px] transition-shadow duration-300 hover:-translate-y-1 overflow-hidden will-change-transform ${cardClass}`}
    >
      {/* Oversized background index watermark */}
      <span
        aria-hidden="true"
        className={`pointer-events-none select-none absolute -top-2 right-5 font-poster-block text-[88px] leading-none tabular-nums ${indexClass}`}
      >
        {pillar.index}
      </span>

      {/* Top row: Icon + Eyebrow */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div
          className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-105 ${iconWrapClass}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <span
          className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${eyebrowClass}`}
        >
          {pillar.eyebrow}
        </span>
      </div>

      {/* Middle: Title & Description */}
      <div className="relative z-10 space-y-2 pt-6 pb-5">
        <h3 className="font-hero-display text-lg sm:text-xl font-semibold tracking-tight leading-snug">
          {pillar.title}
        </h3>
        <p className={`text-xs sm:text-sm leading-relaxed ${bodyClass}`}>
          {pillar.description}
        </p>
      </div>

      {/* Bottom: Highlight footer */}
      <div
        className={`relative z-10 pt-3.5 border-t flex items-center gap-2 text-xs font-medium ${dividerClass}`}
      >
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-[#789575] shrink-0"
        />
        <span>{pillar.highlight}</span>
      </div>
    </motion.article>
  );
};

export const WhyChooseSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.9', 'start 0.15'],
  });

  const headerY = useTransform(
    scrollYProgress,
    [0, 0.5],
    prefersReducedMotion ? [0, 0] : [42, 0]
  );
  const headerOpacity = useTransform(
    scrollYProgress,
    [0, 0.4],
    prefersReducedMotion ? [1, 1] : [0, 1]
  );
  const orbY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [50, -30]
  );

  return (
    <section
      ref={sectionRef}
      id="why-elldo-tech"
      className="relative w-full overflow-hidden bg-[#E5E8CE] text-[#1E261D] border-t border-[#1E261D]/10 px-5 sm:px-8 py-16 lg:py-0 lg:min-h-[100svh] lg:flex lg:flex-col lg:justify-center lg:pt-20 lg:pb-10"
    >
      {/* Realistic Light Cream & Sage Abstract Background */}
      <motion.div
        aria-hidden="true"
        style={{ y: orbY }}
        className="pointer-events-none absolute -inset-y-12 inset-x-0"
      >
        <img
          src="images/why-choose-bg.jpg"
          alt=""
          className="w-full h-full object-cover opacity-55"
          loading="lazy"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#E5E8CE]/85 via-[#E5E8CE]/35 to-[#E5E8CE]/90"
      />

      <div className="relative z-10 max-w-7xl w-full mx-auto space-y-8 lg:space-y-10">
        {/* Clean Editorial Header */}
        <motion.div
          style={{ y: headerY, opacity: headerOpacity }}
          className="max-w-3xl space-y-3.5"
        >
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4E6B4B]">
              WHY ELLDO TECH?
            </span>
            <span aria-hidden="true" className="h-px w-12 bg-[#1E261D]/20" />
          </div>

          <h2 className="font-poster-block uppercase tracking-[0.015em] text-5xl sm:text-6xl lg:text-[62px] leading-[0.94] text-[#1E261D]">
            WHY CHOOSE{' '}
            <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#4E6B4B]">
              Elldo Tech
            </span>
          </h2>

          <p className="text-sm sm:text-base text-[#3F4A3D] leading-relaxed max-w-2xl">
            We don&apos;t just ship generic software. We look closely at how
            your company actually runs, stay reliable when it matters most, and
            deliver the right solution for even the smallest operational problem
            we find.
          </p>
        </motion.div>

        {/* High-Contrast 3-Card Grid with Scroll-Linked Entrance */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
          {PILLARS.map((pillar) => (
            <PillarCard
              key={pillar.index}
              pillar={pillar}
              progress={scrollYProgress}
              reducedMotion={prefersReducedMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
