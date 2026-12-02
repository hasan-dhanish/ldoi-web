import React from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  Users,
  CalendarCheck2,
  FileCheck2,
  CreditCard,
  BarChart3,
  TrendingUp,
  Award,
} from 'lucide-react';

interface HeroSectionProps {
  onWatchInteractiveDemo?: () => void;
}

const BOTTOM_FEATURES = [
  {
    title: 'Student Management',
    icon: <Users className="w-4 h-4" />,
    href: '#features',
  },
  {
    title: 'Attendance Tracking',
    icon: <CalendarCheck2 className="w-4 h-4" />,
    href: '#features',
  },
  {
    title: 'Exams & Results',
    icon: <FileCheck2 className="w-4 h-4" />,
    href: '#features',
  },
  {
    title: 'Fee Management',
    icon: <CreditCard className="w-4 h-4" />,
    href: '#features',
  },
  {
    title: 'Analytics & Reports',
    icon: <BarChart3 className="w-4 h-4" />,
    href: '#features',
  },
];

// Varied attendance heights for thinner vertical bars
const ATTENDANCE_BARS = [42, 76, 58, 88, 64, 94, 52, 82, 71, 91, 67, 96];

export const HeroSection: React.FC<HeroSectionProps> = () => {
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 700], [0, 90]);

  return (
    <section
      id="top"
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between pt-28 pb-7 px-4 sm:px-8 bg-[#092A2A]"
    >
      {/* Full-Screen Cinematic Campus Window Photography with Subtle Parallax */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgY }}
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
              'linear-gradient(180deg, rgba(9, 42, 42, 0.54) 0%, rgba(9, 42, 42, 0.30) 45%, rgba(9, 42, 42, 0.78) 100%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(9, 42, 42, 0.38) 0%, transparent 65%)',
          }}
        />
      </motion.div>

      {/* Main Centerpiece: 2-Line Headline + Symmetrically Aligned Floating Glass Widgets */}
      <div className="relative z-10 max-w-7xl w-full mx-auto mt-10 sm:mt-14 mb-auto py-4 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
        {/* Left Architectural Card: Cumulative Grade (Crisp, no opacity-blur pop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { y: 16 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:block lg:col-span-3"
          style={{ perspective: '900px' }}
        >
          <div
            className="rounded-2xl p-4 bg-[#F8F9F8]/95 text-[#092A2A] border border-white/90 shadow-[0_24px_48px_-14px_rgba(9,42,42,0.55)] space-y-3 max-w-[248px] transition-transform duration-300 hover:rotate-0"
            style={{
              transform: 'rotateY(22deg) rotateZ(2.5deg)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#294B56] text-[12px] font-semibold">
                <span className="w-6 h-6 rounded-md bg-[#0F766E]/12 text-[#0F766E] flex items-center justify-center">
                  <Award className="w-3.5 h-3.5" />
                </span>
                <span>Cumulative Grade</span>
              </div>
              <span className="text-[10px] font-semibold uppercase tracking-wider text-[#294B56]/70">
                Term 2
              </span>
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold tracking-tight text-[#092A2A] tabular-nums">
                8.84
              </span>
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md bg-[#0F766E]/12 text-[11px] font-bold text-[#0F766E]">
                <TrendingUp className="w-3 h-3" />
                +0.42
              </span>
            </div>

            {/* Crisp SVG Line Chart in Deep Teal Green */}
            <svg
              viewBox="0 0 200 44"
              className="w-full h-11 overflow-visible"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="heroTealFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="42" x2="200" y2="42" stroke="#CBD5E1" strokeWidth="1" />
              <path
                d="M0 36 C28 34, 44 25, 72 27 C100 29, 118 17, 146 15 C168 13, 184 8, 200 6 L200 42 L0 42 Z"
                fill="url(#heroTealFill)"
              />
              <path
                d="M0 36 C28 34, 44 25, 72 27 C100 29, 118 17, 146 15 C168 13, 184 8, 200 6"
                fill="none"
                stroke="#0F766E"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <circle cx="200" cy="6" r="3.5" fill="#0F766E" stroke="#F8F9F8" strokeWidth="1.5" />
            </svg>
          </div>
        </motion.div>

        {/* Center Hero Typography (Crisp 2-line lockup aligned with side panels) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 text-center"
        >
          <h1 className="text-4xl sm:text-[44px] lg:text-[44px] xl:text-[52px] font-bold tracking-tight text-white leading-[1.1] drop-shadow-sm">
            <span className="block lg:whitespace-nowrap">
              Run Your Entire Campus,
            </span>
            <span className="text-[#2DD4BF] block mt-1.5 lg:whitespace-nowrap">
              From One Clear Desk.
            </span>
          </h1>
        </motion.div>

        {/* Right Architectural Card: Today's Attendance (Crisp, no opacity-blur pop) */}
        <motion.div
          initial={prefersReducedMotion ? false : { y: 16 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex lg:col-span-3 justify-end"
          style={{ perspective: '900px' }}
        >
          <div
            className="rounded-2xl p-4 bg-[#F8F9F8]/95 text-[#092A2A] border border-white/90 shadow-[0_24px_48px_-14px_rgba(9,42,42,0.55)] space-y-3 w-full max-w-[248px] transition-transform duration-300 hover:rotate-0"
            style={{
              transform: 'rotateY(-22deg) rotateZ(-2.5deg)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#294B56] text-[12px] font-semibold">
                <span className="w-6 h-6 rounded-md bg-[#0F766E]/12 text-[#0F766E] flex items-center justify-center">
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                </span>
                <span>Today&apos;s Attendance</span>
              </div>
              <span className="w-2 h-2 rounded-sm bg-[#A90000]" title="Live indicator" />
            </div>

            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold tracking-tight text-[#092A2A] tabular-nums">
                96.4%
              </span>
              <span className="px-2 py-0.5 rounded-md bg-[#0F766E]/12 text-[11px] font-bold text-[#0F766E]">
                +0.5%
              </span>
            </div>

            {/* Thinner Varied HTML/CSS Mini Bar Chart */}
            <div
              className="h-11 flex items-end justify-between gap-1.5 pt-1 border-b border-slate-200 pb-0.5"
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
                        ? '#0F766E'
                        : i % 3 === 0
                        ? '#14B8A6'
                        : '#CBD5E1',
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Floating Glass Feature Navigation (Icon + Title only, no explanations) */}
      <motion.div
        initial={prefersReducedMotion ? false : { y: 16 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-6xl w-full mx-auto"
      >
        <div className="hero-glass-dock rounded-2xl p-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
          {BOTTOM_FEATURES.map((item) => (
            <a
              key={item.title}
              href={item.href}
              className="group flex items-center justify-center sm:justify-start gap-2.5 px-2.5 py-2.5 rounded-xl hover:bg-white/12 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-[#14B8A6]/20 border border-[#2DD4BF]/25 text-[#2DD4BF] flex items-center justify-center shrink-0 group-hover:bg-[#0F766E] group-hover:text-white transition-colors">
                {item.icon}
              </div>
              <span className="text-[12.5px] font-semibold text-white group-hover:text-[#2DD4BF] transition-colors whitespace-nowrap">
                {item.title}
              </span>
            </a>
          ))}
        </div>
      </motion.div>
    </section>
  );
};
