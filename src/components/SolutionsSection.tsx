import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Building2,
  Coffee,
  Cpu,
  GraduationCap,
  Layers,
  ShieldCheck,
} from 'lucide-react';

type SolutionId = 'schools' | 'hospitality' | 'enterprise';

interface SolutionVertical {
  id: SolutionId;
  index: string;
  tabLabel: string;
  title: string;
  accent: string;
  summary: string;
  products: string[];
  pipeline: Array<{
    step: string;
    label: string;
    detail: string;
  }>;
  beforeAfter: {
    before: string;
    after: string;
    metric: string;
    metricLabel: string;
  };
  icon: React.ComponentType<{ className?: string }>;
}

const SOLUTIONS: SolutionVertical[] = [
  {
    id: 'schools',
    index: '01',
    tabLabel: 'Schools & Campuses',
    title: 'Smart Campus',
    accent: 'Automation',
    summary:
      'Connect your front gate, classrooms, and accounts office into one calm daily loop—no manual registers or fee chasing.',
    products: ['Elldo School ERP', 'RFID Gate Readers', 'ESP32 Smart Bell'],
    pipeline: [
      {
        step: '01 · Capture',
        label: 'RFID Gate Tap',
        detail: 'Students tap in under 0.3s; attendance logs automatically.',
      },
      {
        step: '02 · Sync',
        label: '4-Portal Cloud ERP',
        detail: 'Principals, teachers & parents see live updates and bell schedules.',
      },
      {
        step: '03 · Outcome',
        label: 'Zero Paper Chase',
        detail: 'Instant WhatsApp alerts & UPI fee receipts reconciled in real time.',
      },
    ],
    beforeAfter: {
      before: 'Paper roll-calls, manual bell ringing, and scattered fee registers.',
      after: 'Automated gate-to-ledger sync with 96%+ real-time attendance visibility.',
      metric: '< 0.3s',
      metricLabel: 'Gate-to-Parent Sync',
    },
    icon: GraduationCap,
  },
  {
    id: 'hospitality',
    index: '02',
    tabLabel: 'Cafés & Restaurants',
    title: 'Fast Counter',
    accent: 'Commerce',
    summary:
      'Keep rushes effortless with instant counter billing, live kitchen ticket routing, and automated stock & UPI reconciliation.',
    products: ['Elldo POS & Billing', 'Kitchen Display Sync', 'UPI & Thermal Print'],
    pipeline: [
      {
        step: '01 · Capture',
        label: 'Rapid Counter Order',
        detail: 'Tap-to-bill items with table & takeaway modifiers in seconds.',
      },
      {
        step: '02 · Sync',
        label: '0.4s Kitchen Routing',
        detail: 'Orders hit prep stations instantly with zero lost paper KOTs.',
      },
      {
        step: '03 · Outcome',
        label: 'Clean Day-End Close',
        detail: 'Cash, UPI, and ingredient stock balance automatically at closing.',
      },
    ],
    beforeAfter: {
      before: 'Handwritten KOT slips, queue bottlenecks, and end-of-day tally mismatches.',
      after: 'Sub-second kitchen sync and one-click daily cash/UPI settlement.',
      metric: '0.4s',
      metricLabel: 'Counter-to-Kitchen',
    },
    icon: Coffee,
  },
  {
    id: 'enterprise',
    index: '03',
    tabLabel: 'Offices & Enterprises',
    title: 'Connected',
    accent: 'Operations',
    summary:
      'Unify biometric access, shift tracking, and custom ESP32/IoT relays into a single dashboard engineered for your facility.',
    products: ['Biometric & RFID System', 'Custom Cloud Portal', 'IoT Relay Control'],
    pipeline: [
      {
        step: '01 · Capture',
        label: 'Biometric Check-In',
        detail: 'Tamper-proof fingerprint & RFID verification at every entry point.',
      },
      {
        step: '02 · Sync',
        label: 'Live Shift & Access',
        detail: 'Real-time occupancy, shift hours, and device status in the cloud.',
      },
      {
        step: '03 · Outcome',
        label: 'Audit-Ready Control',
        detail: 'Automated shift logs and remote facility triggers from anywhere.',
      },
    ],
    beforeAfter: {
      before: 'Disconnected door controllers, CSV exports, and manual shift spreadsheets.',
      after: 'Direct cloud-to-device control with 24/7 edge uptime and instant logs.',
      metric: '24/7',
      metricLabel: 'Edge Device Uptime',
    },
    icon: Building2,
  },
];

export const SolutionsSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeId, setActiveId] = useState<SolutionId>('schools');

  const current = SOLUTIONS.find((s) => s.id === activeId) ?? SOLUTIONS[0];
  const ActiveIcon = current.icon;

  const scrollToContact = () => {
    const el = document.getElementById('final-cta');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="solutions"
      className="relative w-full bg-[#EEF0DC] text-[#1E261D] border-t border-[#1E261D]/10 py-16 sm:py-20 lg:min-h-[100svh] lg:flex lg:items-center px-5 sm:px-8 overflow-hidden scroll-mt-0"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 50% at 85% 15%, rgba(120, 149, 117, 0.16) 0%, rgba(238, 240, 220, 0) 70%)',
      }}
    >
      <div className="relative z-10 max-w-7xl w-full mx-auto space-y-8">
        {/* Header + Industry Selector */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#1E261D]/12"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5F7A5C]">
              <Layers className="w-3.5 h-3.5 text-[#789575]" />
              Solutions · Built for Your Space
            </span>
            <h2 className="font-poster-block uppercase tracking-[0.02em] text-4xl sm:text-5xl lg:text-[54px] leading-[1.02] text-[#1E261D]">
              How It{' '}
              <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                Works Together
              </span>
            </h2>
          </div>

          {/* 3-Vertical Selector */}
          <div
            role="tablist"
            aria-label="Industry solutions"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl sm:rounded-full bg-[#E5E8CE] border border-[#1E261D]/12 self-start lg:self-end"
          >
            {SOLUTIONS.map((sol) => {
              const isActive = sol.id === activeId;
              return (
                <button
                  key={sol.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(sol.id)}
                  className={`relative px-4 py-2 rounded-xl sm:rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#E5E8CE]'
                      : 'text-[#3F4A3D] hover:text-[#1E261D]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="solutions-tab-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl sm:rounded-full bg-[#243023]"
                    />
                  )}
                  <span className="relative z-10">{sol.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Active Solution Stage */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5"
          >
            {/* Left Overview & Stack Card (5 cols) */}
            <div className="lg:col-span-5 rounded-3xl bg-[#1E261D] text-[#E5E8CE] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_20px_50px_-24px_rgba(30,38,29,0.4)]">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#93AF90] tabular-nums">
                    {current.index} · Solution Stack
                  </span>
                  <span className="w-10 h-10 rounded-full bg-white/[0.07] border border-white/10 flex items-center justify-center text-[#93AF90]">
                    <ActiveIcon className="w-4 h-4" />
                  </span>
                </div>

                <h3 className="font-poster-block uppercase tracking-[0.02em] text-2xl sm:text-3xl leading-[1.1] text-[#F4F6E8]">
                  {current.title}{' '}
                  <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#93AF90]">
                    {current.accent}
                  </span>
                </h3>

                <p className="text-sm text-[#E5E8CE]/80 leading-relaxed">
                  {current.summary}
                </p>

                {/* Combined Products */}
                <div className="pt-2 space-y-2">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E5E8CE]/55">
                    Powered By
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {current.products.map((prod) => (
                      <span
                        key={prod}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-medium text-[#E5E8CE]"
                      >
                        <Cpu className="w-3 h-3 text-[#93AF90]" />
                        {prod}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                <div>
                  <span className="block font-poster-block text-2xl text-[#93AF90] leading-none tabular-nums">
                    {current.beforeAfter.metric}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#E5E8CE]/60">
                    {current.beforeAfter.metricLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={scrollToContact}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#789575] text-white text-xs sm:text-sm font-semibold hover:bg-[#93AF90] hover:text-[#1E261D] transition-colors cursor-pointer group"
                >
                  <span>Get This Solution</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>

            {/* Right: 3-Step Workflow Pipeline + Before/After (7 cols) */}
            <div className="lg:col-span-7 flex flex-col justify-between gap-5">
              {/* 3-Step Connected Pipeline */}
              <div className="rounded-3xl bg-[#E5E8CE] border border-[#1E261D]/10 p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5F7A5C]">
                    End-to-End Flow
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#3F4A3D]">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#789575]" />
                    Zero Third-Party Middleware
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {current.pipeline.map((item, idx) => (
                    <div
                      key={item.step}
                      className={`space-y-1.5 ${
                        idx > 0
                          ? 'sm:border-l sm:border-[#1E261D]/10 sm:pl-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#1E261D]/10'
                          : ''
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#789575] tabular-nums">
                        {item.step}
                      </span>
                      <h4 className="font-hero-display text-base font-bold text-[#1E261D]">
                        {item.label}
                      </h4>
                      <p className="text-xs text-[#3F4A3D] leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Before vs After Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-3xl bg-[#E5E8CE]/65 border border-[#1E261D]/10 p-5 space-y-1.5">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#3F4A3D]/70">
                    Before Elldo
                  </span>
                  <p className="text-xs sm:text-sm text-[#3F4A3D] leading-relaxed">
                    {current.beforeAfter.before}
                  </p>
                </div>

                <div className="rounded-3xl bg-[#789575]/18 border border-[#789575]/35 p-5 space-y-1.5">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-[0.16em] text-[#5F7A5C]">
                    With Elldo Connected
                  </span>
                  <p className="text-xs sm:text-sm text-[#1E261D] font-medium leading-relaxed">
                    {current.beforeAfter.after}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
