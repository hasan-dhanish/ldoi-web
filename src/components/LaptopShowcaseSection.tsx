import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Users,
  UserCog,
  CalendarCheck2,
  CalendarClock,
  FileSpreadsheet,
  Receipt,
  MessageSquare,
  Bus,
  BookOpen,
  PackageCheck,
  LineChart,
} from 'lucide-react';
import { ContainerScroll } from './ui/container-scroll-animation';
import { SchoolErpDemo } from './SchoolErpDemo';
import type { ErpModuleId } from '../types/erp';

const LOOPING_MODULES = [
  'Staff Management.',
  'Student Attendance.',
  'Fee & Billing.',
  'Exam & Grading.',
  'Smart Timetables.',
  'Campus Hardware.',
  'Parent Updates.',
  'Library & Transport.',
];

interface RollingFeature {
  title: string;
  description: string;
  tag: string;
  icon: React.ReactNode;
}

const FEATURE_ROW_1: RollingFeature[] = [
  {
    title: 'Student Information Management',
    description:
      'Complete digital profiles covering admissions, guardian contacts, medical notes, and document archives.',
    tag: 'Core Registry',
    icon: <Users className="w-4 h-4" />,
  },
  {
    title: 'Teacher & Staff Management',
    description:
      'Faculty directories, subject allocations, leave tracking, and payroll-ready attendance logs.',
    tag: 'Faculty',
    icon: <UserCog className="w-4 h-4" />,
  },
  {
    title: 'Attendance Management',
    description:
      'Fast classroom roll calls with instant parent alerts and RFID or biometric terminal sync.',
    tag: 'Live Sync',
    icon: <CalendarCheck2 className="w-4 h-4" />,
  },
  {
    title: 'Timetable Management',
    description:
      'Conflict-free class scheduling, room assignments, and substitute teacher coverage in seconds.',
    tag: 'Scheduling',
    icon: <CalendarClock className="w-4 h-4" />,
  },
  {
    title: 'Examination Management',
    description:
      'Structured exam calendars, gradebook entry, grading scales, and printable report cards.',
    tag: 'Academics',
    icon: <FileSpreadsheet className="w-4 h-4" />,
  },
  {
    title: 'Fee & Payment Management',
    description:
      'Automated term invoicing, installment tracking, digital receipts, and overdue follow-ups.',
    tag: 'Finance Engine',
    icon: <Receipt className="w-4 h-4" />,
  },
];

const FEATURE_ROW_2: RollingFeature[] = [
  {
    title: 'Parent Communication',
    description:
      'Direct announcements, attendance updates, and circular notices without scattered chat groups.',
    tag: 'Messaging',
    icon: <MessageSquare className="w-4 h-4" />,
  },
  {
    title: 'Transport Management',
    description:
      'Route mapping, bus stop rosters, driver logs, and vehicle maintenance reminders.',
    tag: 'Fleet & GPS',
    icon: <Bus className="w-4 h-4" />,
  },
  {
    title: 'Library Management',
    description:
      'Book cataloguing, barcode issue and return tracking, and automated overdue return notices.',
    tag: 'Catalog',
    icon: <BookOpen className="w-4 h-4" />,
  },
  {
    title: 'Inventory Management',
    description:
      'Track lab equipment, uniforms, stationery stock levels, and vendor purchase orders.',
    tag: 'Assets',
    icon: <PackageCheck className="w-4 h-4" />,
  },
  {
    title: 'Reports & Analytics',
    description:
      'Executive summaries across attendance trends, fee collection status, and academic performance.',
    tag: 'Leadership Insights',
    icon: <LineChart className="w-4 h-4" />,
  },
];

const FeatureMarqueeCard: React.FC<{ feature: RollingFeature }> = ({
  feature,
}) => (
  <div className="w-[270px] sm:w-[300px] shrink-0 rounded-2xl p-4 bg-[#09090B]/55 backdrop-blur-md border border-white/10 shadow-[0_16px_32px_-12px_rgba(0,0,0,0.45)] flex flex-col justify-between gap-2.5">
    <div className="flex items-center justify-between gap-2">
      <div className="w-8 h-8 rounded-lg bg-[#064E3B]/80 border border-[#10B981]/30 text-[#D9FF43] flex items-center justify-center shrink-0">
        {feature.icon}
      </div>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#10B981]/90 bg-[#10B981]/10 border border-[#10B981]/20 px-2 py-0.5 rounded-full">
        {feature.tag}
      </span>
    </div>
    <div className="space-y-1">
      <h3 className="text-[13px] font-semibold text-[#F8FAFC] leading-snug truncate">
        {feature.title}
      </h3>
      <p className="text-[11px] text-white/60 leading-relaxed line-clamp-2">
        {feature.description}
      </p>
    </div>
  </div>
);

export const LaptopShowcaseSection: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ErpModuleId>('overview');
  const [phraseIndex, setPhraseIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const interval = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % LOOPING_MODULES.length);
    }, 2200);
    return () => window.clearInterval(interval);
  }, [prefersReducedMotion]);

  return (
    <section
      id="features"
      className="relative px-4 sm:px-8 text-[#F8FAFC] overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #09090B 0%, #064E3B 100%)',
      }}
    >
      <span id="erp-preview" className="sr-only" aria-hidden="true" />
      {/* Abstract Architectural Background Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft atmospheric depth blooms */}
        <div
          className="absolute -top-24 -left-24 w-[520px] h-[520px] rounded-full opacity-40 blur-[110px]"
          style={{
            background:
              'radial-gradient(circle, rgba(6, 78, 59, 0.42) 0%, rgba(9, 9, 11, 0) 70%)',
          }}
        />
        <div
          className="absolute -bottom-32 -right-20 w-[600px] h-[600px] rounded-full opacity-35 blur-[120px]"
          style={{
            background:
              'radial-gradient(circle, rgba(217, 255, 67, 0.34) 0%, rgba(6, 78, 59, 0) 70%)',
          }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[420px] rounded-full opacity-25 blur-[100px]"
          style={{
            background:
              'radial-gradient(ellipse, rgba(16, 185, 129, 0.24) 0%, transparent 72%)',
          }}
        />

        {/* Subtle masked architectural grid */}
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(16, 185, 129, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(16, 185, 129, 0.055) 1px, transparent 1px)',
            backgroundSize: '56px 56px',
            maskImage:
              'radial-gradient(ellipse 75% 65% at 50% 52%, black 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 65% at 50% 52%, black 35%, transparent 100%)',
          }}
        />

        {/* Sweeping geometric contour arcs & orbital nodes */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
        >
          <defs>
            <linearGradient id="erpArcA" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D9FF43" stopOpacity="0" />
              <stop offset="45%" stopColor="#10B981" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#D9FF43" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="erpArcB" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#D9FF43" stopOpacity="0" />
              <stop offset="50%" stopColor="#D9FF43" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Outer sweeping arc */}
          <path
            d="M -120 680 C 220 220, 1180 140, 1560 540"
            stroke="url(#erpArcA)"
            strokeWidth="1.25"
          />
          {/* Counter-arc */}
          <path
            d="M -80 260 C 360 760, 1080 780, 1520 280"
            stroke="url(#erpArcB)"
            strokeWidth="1.25"
          />
          {/* Subtle orbital rings framing the tablet */}
          <circle
            cx="720"
            cy="495"
            r="390"
            stroke="rgba(16, 185, 129, 0.075)"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle
            cx="720"
            cy="495"
            r="520"
            stroke="rgba(248, 250, 252, 0.05)"
            strokeWidth="1"
          />
          {/* Accent nodes along arcs */}
          <circle cx="242" cy="366" r="3" fill="#10B981" fillOpacity="0.4" />
          <circle cx="1195" cy="310" r="3.5" fill="#D9FF43" fillOpacity="0.45" />
          <circle cx="1065" cy="645" r="2.5" fill="#10B981" fillOpacity="0.4" />
        </svg>
      </div>

      {/* Rolling Feature Cards Marquee Layer Behind Tablet */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-[24%] bottom-6 z-[2] flex flex-col justify-center gap-5 overflow-hidden"
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%)',
        }}
      >
        {/* Row 1: Scrolls Left */}
        <div className="flex w-max gap-4 animate-marquee-left opacity-80">
          {[...FEATURE_ROW_1, ...FEATURE_ROW_1].map((feature, idx) => (
            <FeatureMarqueeCard
              key={`row1-${feature.title}-${idx}`}
              feature={feature}
            />
          ))}
        </div>

        {/* Row 2: Scrolls Right */}
        <div className="flex w-max gap-4 animate-marquee-right opacity-80">
          {[...FEATURE_ROW_2, ...FEATURE_ROW_2].map((feature, idx) => (
            <FeatureMarqueeCard
              key={`row2-${feature.title}-${idx}`}
              feature={feature}
            />
          ))}
        </div>

        {/* Row 3: Scrolls Left (All 11 modules) */}
        <div className="hidden sm:flex w-max gap-4 animate-marquee-left opacity-70">
          {[...FEATURE_ROW_1, ...FEATURE_ROW_2, ...FEATURE_ROW_1, ...FEATURE_ROW_2].map(
            (feature, idx) => (
              <FeatureMarqueeCard
                key={`row3-${feature.title}-${idx}`}
                feature={feature}
              />
            )
          )}
        </div>
      </div>

      <div className="relative z-10">
        <ContainerScroll
        titleComponent={
          <div className="pb-4 md:pb-6">
            <h2 className="font-hero-display text-[26px] sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.15] text-[#F8FAFC] flex flex-col sm:flex-row items-center sm:items-baseline justify-center gap-x-2.5 gap-y-1">
              <span className="shrink-0 whitespace-nowrap">One desk for</span>
              <span className="inline-grid overflow-hidden align-bottom py-1 -my-1 max-w-full text-center sm:text-left">
                {/* Invisible longest-phrase sizer locks horizontal position */}
                <span
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1 whitespace-nowrap font-serif-editorial italic font-normal text-[1.12em] select-none pointer-events-none"
                >
                  Library &amp; Transport.
                </span>
                {prefersReducedMotion ? (
                  <span className="col-start-1 row-start-1 whitespace-nowrap font-serif-editorial italic font-normal text-[#D9FF43] text-[1.12em]">
                    {LOOPING_MODULES[0]}
                  </span>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={LOOPING_MODULES[phraseIndex]}
                      initial={{ y: '80%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={{ y: '-80%', opacity: 0 }}
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      className="col-start-1 row-start-1 inline-block whitespace-nowrap font-serif-editorial italic font-normal text-[#D9FF43] text-[1.12em]"
                    >
                      {LOOPING_MODULES[phraseIndex]}
                    </motion.span>
                  </AnimatePresence>
                )}
              </span>
            </h2>
          </div>
        }
      >
        <SchoolErpDemo
          activeModule={activeModule}
          onSelectModule={setActiveModule}
        />
        </ContainerScroll>
      </div>
    </section>
  );
};
