import React, { useRef } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ShaderBackground } from './ui/saddu';
import {
  ArrowRight,
  BarChart3,
  Bell,
  BookOpen,
  CalendarCheck2,
  CreditCard,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Play,
  Settings,
  TrendingUp,
  Users,
} from 'lucide-react';

interface CompanyHomeHeroProps {
  onExploreProducts?: () => void;
  onWatchOverview?: () => void;
}

const ATTENDANCE_TREND = [44, 58, 52, 71, 66, 84, 78, 92, 96];

const FEATURE_STRIP_ITEMS = [
  {
    icon: <GraduationCap className="w-4 h-4" />,
    title: 'Student Management',
    description: 'Track and manage student lifecycle',
  },
  {
    icon: <CalendarCheck2 className="w-4 h-4" />,
    title: 'Attendance Tracking',
    description: 'Real-time attendance insights',
  },
  {
    icon: <FileCheck2 className="w-4 h-4" />,
    title: 'Exams & Results',
    description: 'Conduct and publish results',
  },
  {
    icon: <CreditCard className="w-4 h-4" />,
    title: 'Fee Management',
    description: 'Automate fee collection',
  },
  {
    icon: <BarChart3 className="w-4 h-4" />,
    title: 'Analytics & Reports',
    description: 'Make data-driven decisions',
  },
];

export const CompanyHomeHero: React.FC<CompanyHomeHeroProps> = ({
  onExploreProducts,
  onWatchOverview,
}) => {
  const heroRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 20, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 20, mass: 0.6 });

  // Scroll + mouse parallax for the fluted-glass shader background
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const shaderScrollY = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const shaderScrollScale = useTransform(scrollYProgress, [0, 1], [1.06, 1.14]);
  const shaderMouseX = useTransform(smoothX, [-0.5, 0.5], [18, -18]);
  const shaderMouseY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  // 3/4 perspective tilt matching the floating laptop composition
  const laptopRotateY = useTransform(smoothX, [-0.5, 0.5], [-16, -6]);
  const laptopRotateX = useTransform(smoothY, [-0.5, 0.5], [6, -1]);

  // Subtle counter-parallax for the two floating glass cards
  const card1X = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const card1Y = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);
  const card2X = useTransform(smoothX, [-0.5, 0.5], [12, -12]);
  const card2Y = useTransform(smoothY, [-0.5, 0.5], [8, -8]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    rawX.set((e.clientX - rect.left) / rect.width - 0.5);
    rawY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <section
      id="top"
      ref={heroRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative min-h-[100svh] flex flex-col justify-between pt-28 sm:pt-32 pb-8 px-4 sm:px-8 bg-[#F6F2EA] text-[#092A2A] overflow-hidden"
    >
      {/* Background Art Direction: Parallax Fluted-Glass WebGL Shader (Ivory + Orange) + Soft Readability Veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  y: shaderScrollY,
                  scale: shaderScrollScale,
                  x: shaderMouseX,
                  translateY: shaderMouseY,
                }
          }
          className="absolute inset-0 scale-105 will-change-transform"
        >
          <ShaderBackground className="w-full h-full" />
        </motion.div>

        {/* Soft Ivory Veil keeping headline & UI crisp over fluted glass */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(246, 242, 234, 0.82) 0%, rgba(246, 242, 234, 0.58) 48%, rgba(246, 242, 234, 0.28) 100%)',
          }}
        />
      </div>

      {/* Main Two-Column Hero Composition */}
      <div className="relative z-10 max-w-7xl w-full mx-auto my-auto py-4 lg:py-4 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-6 items-center">
        {/* LEFT COLUMN */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 space-y-5"
        >
          {/* Orange Eyebrow + Hairline Accent */}
          <div className="flex items-center gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F26422] whitespace-nowrap">
              SMARTER SOLUTIONS. STRONGER INSTITUTIONS.
            </p>
            <span
              aria-hidden="true"
              className="hidden sm:block h-px flex-1 max-w-[90px] bg-[#F26422]/40"
            />
          </div>

          <h1 className="font-hero-display text-[42px] sm:text-[56px] lg:text-[60px] xl:text-[70px] font-bold tracking-[-0.03em] leading-[1.01] text-[#092A2A]">
            <span className="block xl:whitespace-nowrap">Connected systems.</span>
            <span className="block">Beautifully</span>
            <span className="block font-serif-editorial italic font-normal text-[#F26422] text-[1.1em] tracking-normal mt-0.5">
              engineered.
            </span>
          </h1>

          <p className="max-w-md text-base sm:text-[17px] text-[#294B56] leading-relaxed">
            Build a smarter, more connected campus with Elldo Tech — powering School
            ERP, Restaurant POS and Café Management.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onExploreProducts}
              className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm font-semibold text-[#F6F2EA] shadow-[0_14px_30px_-10px_rgba(9,42,42,0.45)] transition-all hover:-translate-y-0.5 cursor-pointer"
              style={{
                background: 'linear-gradient(135deg, #0E3C3C 0%, #092A2A 100%)',
              }}
            >
              <span>Explore Our Products</span>
              <ArrowRight className="w-4 h-4 text-[#F26422] transition-transform duration-200 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={onWatchOverview}
              className="group inline-flex items-center gap-2.5 px-2 py-2 rounded-xl text-sm font-semibold text-[#092A2A] hover:text-[#F26422] transition-colors cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full border border-[#092A2A]/20 bg-white/80 group-hover:border-[#F26422]/50 group-hover:bg-white flex items-center justify-center transition-colors shadow-2xs">
                <Play className="w-3.5 h-3.5 fill-[#092A2A] text-[#092A2A] group-hover:fill-[#F26422] group-hover:text-[#F26422] ml-0.5 transition-colors" />
              </span>
              <span>Watch Overview</span>
            </button>
          </div>

          <p className="text-xs text-[#294B56]/75 pt-1">
            Unified software &amp; campus automation engineered for daily
            operations.
          </p>
        </motion.div>

        {/* RIGHT COLUMN: 3/4 Perspective Floating Laptop + 2 Top Floating Cards */}
        <div className="lg:col-span-7 relative flex items-center justify-center pt-10 pb-8 lg:pt-12 lg:pb-6">
          {/* Soft Contact Shadow on Pedestal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 w-[78%] max-w-[490px] h-8 rounded-[100%] bg-[#092A2A]/22 blur-xl"
          />

          <div
            className="relative w-full max-w-[610px]"
            style={{ perspective: '1500px' }}
          >
            {/* Floating Analytics Card 1: Total Students (Above Top-Left of Laptop) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: card1X, y: card1Y, rotateY: -8 }
              }
              className="hidden sm:flex flex-col justify-between absolute -left-2 md:-left-6 -top-14 md:-top-12 z-30 w-[196px] p-3.5 rounded-[20px] bg-[#F6F2EA]/80 backdrop-blur-md border border-white/85 shadow-[0_20px_44px_-14px_rgba(9,42,42,0.16)]"
            >
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-[#092A2A]/8 text-[#092A2A] flex items-center justify-center shrink-0">
                  <Users className="w-3.5 h-3.5" />
                </span>
                <span className="text-[11px] font-medium text-[#294B56]">
                  Total Students
                </span>
              </div>

              <div className="flex items-baseline gap-2 my-1">
                <span className="text-xl font-bold tracking-tight text-[#092A2A] tabular-nums">
                  2,480
                </span>
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#0876A9]">
                  <TrendingUp className="w-2.5 h-2.5" />
                  +6.2%
                </span>
              </div>

              <svg
                viewBox="0 0 140 24"
                className="w-full h-5 overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cyanSpark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0876A9" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0876A9" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 20 C22 18, 38 13, 60 15 C82 17, 98 8, 120 6 C130 5, 135 3, 140 2 L140 24 L0 24 Z"
                  fill="url(#cyanSpark)"
                />
                <path
                  d="M0 20 C22 18, 38 13, 60 15 C82 17, 98 8, 120 6 C130 5, 135 3, 140 2"
                  fill="none"
                  stroke="#0876A9"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="140" cy="2" r="2.2" fill="#0876A9" />
              </svg>
            </motion.div>

            {/* Floating Analytics Card 2: Today's Attendance (Above Top-Right of Laptop) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: card2X, y: card2Y, rotateY: -8 }
              }
              className="hidden sm:flex flex-col justify-between absolute right-0 md:-right-4 -top-16 md:-top-14 z-30 w-[198px] p-3.5 rounded-[20px] bg-[#F6F2EA]/80 backdrop-blur-md border border-white/85 shadow-[0_20px_44px_-14px_rgba(9,42,42,0.16)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-[#294B56]">
                  Today&apos;s Attendance
                </span>
                <span className="text-[10px] font-semibold text-[#0876A9] tabular-nums">
                  +0.5%
                </span>
              </div>

              <div className="text-xl font-bold tracking-tight text-[#092A2A] tabular-nums my-1">
                96.4%
              </div>

              <div
                className="h-6 flex items-end justify-between gap-1"
                aria-hidden="true"
              >
                {ATTENDANCE_TREND.map((val, i) => (
                  <div
                    key={i}
                    className="flex-1 rounded-t-sm"
                    style={{
                      height: `${val}%`,
                      background:
                        i >= 6
                          ? '#0876A9'
                          : i >= 3
                            ? 'rgba(8, 118, 169, 0.45)'
                            : 'rgba(41, 75, 86, 0.22)',
                    }}
                  />
                ))}
              </div>
            </motion.div>

            {/* Realistic Floating 3D Aluminium Laptop */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
              transition={
                prefersReducedMotion
                  ? undefined
                  : { duration: 6, repeat: Infinity, ease: 'easeInOut' }
              }
            >
              <motion.div
                style={
                  prefersReducedMotion
                    ? { transform: 'rotateY(-11deg) rotateX(3deg)' }
                    : {
                        rotateY: laptopRotateY,
                        rotateX: laptopRotateX,
                        transformStyle: 'preserve-3d',
                      }
                }
                className="relative mx-auto w-full"
              >
                {/* Laptop Lid (Brushed Aluminium Rim + Dark Bezel + HTML/CSS Dashboard) */}
                <div
                  className="relative rounded-t-[18px] p-[5px] sm:p-[7px] shadow-[0_28px_56px_-18px_rgba(9,42,42,0.34)]"
                  style={{
                    background:
                      'linear-gradient(145deg, #E2E8F0 0%, #CBD5E1 48%, #94A3B8 100%)',
                  }}
                >
                  <div className="relative rounded-[12px] bg-[#0B1414] p-[5px] sm:p-[6px] ring-1 ring-black/40">
                    {/* Top Webcam Dot */}
                    <div
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-slate-700 mx-auto mb-1"
                    />

                    {/* LIVE HTML/CSS SCHOOL ERP ADMIN DASHBOARD */}
                    <div className="rounded-[8px] overflow-hidden bg-[#FAF7F2] text-[#092A2A] flex min-h-[250px] sm:min-h-[305px] text-left select-none shadow-inner">
                      {/* Dark Teal Sidebar */}
                      <aside className="w-24 sm:w-32 bg-[#092A2A] text-[#F6F2EA] p-2.5 flex flex-col justify-between shrink-0">
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-1.5 px-1">
                            <span className="w-4 h-4 rounded bg-[#F26422] flex items-center justify-center text-[9px] font-bold text-white">
                              L
                            </span>
                            <span className="text-[10px] font-bold tracking-tight">
                              Elldo Tech
                            </span>
                          </div>

                          <nav className="space-y-0.5 text-[9px]">
                            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-white/14 text-white font-semibold">
                              <LayoutDashboard className="w-2.5 h-2.5 text-[#F26422] shrink-0" />
                              <span className="truncate">Dashboard</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <Users className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Students</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <CalendarCheck2 className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Attendance</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <BookOpen className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Examinations</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <CreditCard className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Fees</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <BarChart3 className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Reports</span>
                            </div>
                            <div className="flex items-center gap-1.5 px-2 py-1 rounded-md text-white/65">
                              <Settings className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">Settings</span>
                            </div>
                          </nav>
                        </div>

                        <div className="px-2 py-1 rounded bg-white/[0.06] text-[8px] text-white/70 truncate">
                          Term 2 · Synced
                        </div>
                      </aside>

                      {/* Main Dashboard Canvas */}
                      <div className="flex-1 p-2.5 sm:p-3.5 space-y-2.5 overflow-hidden">
                        {/* Dashboard Top Bar */}
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="text-[11px] sm:text-[13px] font-bold text-[#092A2A]">
                              Dashboard
                            </div>
                            <div className="text-[8px] text-[#294B56]">
                              Campus Overview · Sample Workspace
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-white border border-[#092A2A]/10 flex items-center justify-center text-[#294B56]">
                              <Bell className="w-2.5 h-2.5" />
                            </span>
                            <span className="w-5 h-5 rounded-full bg-[#092A2A] text-white text-[8px] font-bold flex items-center justify-center">
                              A
                            </span>
                          </div>
                        </div>

                        {/* Top 3 KPI Cards */}
                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                          <div className="rounded-lg bg-white p-2 border border-[#092A2A]/8 flex items-center gap-2 shadow-2xs">
                            <span className="hidden sm:flex w-6 h-6 rounded-full bg-[#0876A9]/12 text-[#0876A9] items-center justify-center shrink-0">
                              <Users className="w-3 h-3" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[7px] sm:text-[8px] text-[#294B56] truncate">
                                Total Students
                              </div>
                              <div className="text-[11px] sm:text-[13px] font-bold text-[#092A2A] tabular-nums">
                                2,480
                              </div>
                            </div>
                          </div>

                          <div className="rounded-lg bg-white p-2 border border-[#092A2A]/8 flex items-center gap-2 shadow-2xs">
                            <span className="hidden sm:flex w-6 h-6 rounded-full bg-[#0876A9]/12 text-[#0876A9] items-center justify-center shrink-0">
                              <GraduationCap className="w-3 h-3" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[7px] sm:text-[8px] text-[#294B56] truncate">
                                Total Teachers
                              </div>
                              <div className="text-[11px] sm:text-[13px] font-bold text-[#092A2A] tabular-nums">
                                186
                              </div>
                            </div>
                          </div>

                          <div className="rounded-lg bg-white p-2 border border-[#092A2A]/8 flex items-center gap-2 shadow-2xs">
                            <span className="hidden sm:flex w-6 h-6 rounded-full bg-emerald-500/12 text-emerald-700 items-center justify-center shrink-0">
                              <CalendarCheck2 className="w-3 h-3" />
                            </span>
                            <div className="min-w-0">
                              <div className="text-[7px] sm:text-[8px] text-[#294B56] truncate">
                                Attendance
                              </div>
                              <div className="text-[11px] sm:text-[13px] font-bold text-[#092A2A] tabular-nums">
                                96.4%
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Middle Grid: Attendance Overview + Fee Collection Donut & Exams */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                          <div className="sm:col-span-7 rounded-lg bg-white p-2.5 border border-[#092A2A]/8 flex flex-col justify-between space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="text-[9px] font-semibold text-[#092A2A]">
                                Attendance Overview
                              </span>
                              <span className="text-[8px] text-[#294B56]">
                                This Month
                              </span>
                            </div>
                            <svg
                              viewBox="0 0 220 64"
                              className="w-full h-14"
                              aria-hidden="true"
                            >
                              <defs>
                                <linearGradient
                                  id="dashArea"
                                  x1="0"
                                  y1="0"
                                  x2="0"
                                  y2="1"
                                >
                                  <stop
                                    offset="0%"
                                    stopColor="#0876A9"
                                    stopOpacity="0.24"
                                  />
                                  <stop
                                    offset="100%"
                                    stopColor="#0876A9"
                                    stopOpacity="0"
                                  />
                                </linearGradient>
                              </defs>
                              <line
                                x1="0"
                                y1="20"
                                x2="220"
                                y2="20"
                                stroke="#E5E7EB"
                                strokeDasharray="3 3"
                                strokeWidth="0.8"
                              />
                              <line
                                x1="0"
                                y1="42"
                                x2="220"
                                y2="42"
                                stroke="#E5E7EB"
                                strokeDasharray="3 3"
                                strokeWidth="0.8"
                              />
                              <path
                                d="M0 48 C28 44, 44 30, 72 34 C98 38, 120 18, 148 22 C176 26, 196 12, 220 10 L220 64 L0 64 Z"
                                fill="url(#dashArea)"
                              />
                              <path
                                d="M0 48 C28 44, 44 30, 72 34 C98 38, 120 18, 148 22 C176 26, 196 12, 220 10"
                                fill="none"
                                stroke="#0876A9"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                              <circle cx="220" cy="10" r="3" fill="#0876A9" />
                            </svg>
                            <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[8px] text-[#294B56]">
                              <span className="truncate">
                                Recent: RFID Gate synced 1,140 check-ins
                              </span>
                              <span className="text-[#0876A9] font-semibold shrink-0">
                                Live
                              </span>
                            </div>
                          </div>

                          <div className="sm:col-span-5 space-y-2">
                            {/* Fee Collection with Ring Gauge */}
                            <div className="rounded-lg bg-white p-2 border border-[#092A2A]/8 flex items-center justify-between gap-2">
                              <div>
                                <div className="text-[8px] text-[#294B56]">
                                  Fee Collection
                                </div>
                                <div className="text-[13px] font-bold text-[#092A2A] tabular-nums">
                                  94.2%
                                </div>
                                <div className="text-[7px] text-[#F26422] font-semibold">
                                  +2.4% vs Term 1
                                </div>
                              </div>
                              <svg
                                viewBox="0 0 36 36"
                                className="w-9 h-9 -rotate-90 shrink-0"
                                aria-hidden="true"
                              >
                                <circle
                                  cx="18"
                                  cy="18"
                                  r="14"
                                  fill="none"
                                  stroke="#F1ECE4"
                                  strokeWidth="4"
                                />
                                <circle
                                  cx="18"
                                  cy="18"
                                  r="14"
                                  fill="none"
                                  stroke="#F26422"
                                  strokeWidth="4"
                                  strokeDasharray="82 100"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </div>

                            {/* Upcoming Exams */}
                            <div className="rounded-lg bg-white p-2 border border-[#092A2A]/8 space-y-1">
                              <div className="text-[8px] font-semibold text-[#092A2A]">
                                Upcoming Exams
                              </div>
                              <div className="flex items-center justify-between text-[7.5px] py-0.5 border-b border-slate-100">
                                <span className="text-[#092A2A] font-medium">
                                  Mid-Term Exams
                                </span>
                                <span className="text-[#F26422] font-semibold">
                                  12 May
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[7.5px]">
                                <span className="text-[#092A2A] font-medium">
                                  Internal Assessment
                                </span>
                                <span className="text-[#294B56]">18 May</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Angled 3D Keyboard Deck + Trackpad + Aluminium Side Edge */}
                <div className="relative mx-auto w-full" style={{ perspective: '600px' }}>
                  {/* Angled Keyboard Surface */}
                  <div
                    className="mx-auto w-[108%] -ml-[4%] h-11 sm:h-14 rounded-b-[12px] border-x border-t border-white/60 px-6 sm:px-10 pt-2 pb-1.5 flex flex-col justify-between shadow-[0_18px_32px_-12px_rgba(9,42,42,0.35)]"
                    style={{
                      transform: 'rotateX(58deg)',
                      transformOrigin: 'top center',
                      background:
                        'linear-gradient(180deg, #CBD5E1 0%, #E2E8F0 55%, #CBD5E1 100%)',
                    }}
                  >
                    {/* Recessed Dark Keyboard Well */}
                    <div className="w-full h-5 sm:h-6 rounded bg-[#1E293B]/90 border border-black/20 px-2 py-1 flex flex-col justify-between">
                      <div className="grid grid-cols-12 gap-0.5 h-1.5">
                        {Array.from({ length: 12 }).map((_, i) => (
                          <span key={i} className="bg-slate-800 rounded-[1px]" />
                        ))}
                      </div>
                      <div className="grid grid-cols-10 gap-0.5 h-1.5">
                        {Array.from({ length: 10 }).map((_, i) => (
                          <span key={i} className="bg-slate-800 rounded-[1px]" />
                        ))}
                      </div>
                    </div>
                    {/* Trackpad */}
                    <div className="w-20 sm:w-28 h-2.5 sm:h-3 mx-auto rounded bg-slate-300/80 border border-slate-400/50" />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Ivory Glass Feature Strip */}
      <div className="relative z-10 max-w-7xl w-full mx-auto pt-2">
        <div className="rounded-2xl bg-[#F6F2EA]/82 backdrop-blur-md border border-[#092A2A]/10 shadow-[0_12px_36px_-16px_rgba(9,42,42,0.12)] px-4 sm:px-6 py-4 flex lg:grid lg:grid-cols-5 gap-5 lg:gap-0 overflow-x-auto lg:overflow-visible erp-scroll">
          {FEATURE_STRIP_ITEMS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: 0.2 + idx * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
              className={`min-w-[190px] lg:min-w-0 flex items-start gap-3 shrink-0 lg:shrink ${
                idx < FEATURE_STRIP_ITEMS.length - 1
                  ? 'lg:pr-5 lg:border-r lg:border-[#092A2A]/10'
                  : ''
              } ${idx > 0 ? 'lg:pl-5' : ''}`}
            >
              <div className="w-8 h-8 rounded-lg bg-[#092A2A]/8 text-[#092A2A] flex items-center justify-center shrink-0 mt-0.5">
                {item.icon}
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-bold text-[#092A2A] whitespace-nowrap">
                  {item.title}
                </div>
                <p className="text-[11px] text-[#294B56] leading-snug mt-0.5">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
