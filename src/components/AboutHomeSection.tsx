import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Cpu,
  CreditCard,
  GraduationCap,
  Lightbulb,
  Target,
} from 'lucide-react';

interface AboutHomeSectionProps {
  onOpenAbout?: () => void;
}

type StackLayerId = 'cloud' | 'hardware' | 'ledger';

const STACK_LAYERS: Array<{
  id: StackLayerId;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  chips: string[];
  metric: string;
  metricLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'cloud',
    label: 'Cloud OS',
    eyebrow: '01 · Software Layer',
    title: 'Multi-portal platforms built for daily speed.',
    description:
      'From principals and teachers to café cashiers, every role gets a calm, responsive workspace that stays synced in real time.',
    chips: ['4-Portal School ERP', 'Role-Based Access', 'Instant Reports'],
    metric: '4',
    metricLabel: 'Connected Portals',
    icon: GraduationCap,
  },
  {
    id: 'hardware',
    label: 'Edge Hardware',
    eyebrow: '02 · Physical Layer',
    title: 'RFID gates, biometrics & smart relays wired right in.',
    description:
      'No brittle third-party bridges. Our ESP32 controllers, RFID readers, and smart bells talk directly to the cloud.',
    chips: ['ESP32 Smart Bell', 'RFID Turnstiles', 'Biometric Sync'],
    metric: '< 0.3s',
    metricLabel: 'Tap-to-Cloud Sync',
    icon: Cpu,
  },
  {
    id: 'ledger',
    label: 'Unified Ledger',
    eyebrow: '03 · Commerce Layer',
    title: 'Fees, POS billing & receipts in one source of truth.',
    description:
      'Every counter order, UPI fee payment, and inventory movement reconciles automatically with zero spreadsheet chasing.',
    chips: ['POS & Kitchen Sync', 'UPI Fee Ledger', 'Audit-Ready Logs'],
    metric: '24/7',
    metricLabel: 'Live Reconciliation',
    icon: CreditCard,
  },
];

const PURPOSE_TABS = [
  {
    id: 'mission' as const,
    index: '01',
    label: 'Mission',
    headline: 'Simplify complexity.',
    accent: 'Engineer possibilities.',
    body: 'We turn complex operational challenges into simple, reliable systems through purposeful software and hardware engineering.',
    icon: Target,
  },
  {
    id: 'vision' as const,
    index: '02',
    label: 'Vision',
    headline: 'Intelligent systems.',
    accent: 'Connected future.',
    body: 'To build a future powered by connected, intelligent systems that quietly elevate everyday operations.',
    icon: Lightbulb,
  },
];

const CORE_PILLARS = [
  {
    num: '01',
    title: 'Software First',
    desc: 'Calm, fast interfaces designed for non-technical teams.',
  },
  {
    num: '02',
    title: 'Hardware Native',
    desc: 'Direct cloud-to-device control without flaky middleware.',
  },
  {
    num: '03',
    title: 'Built to Last',
    desc: 'Engineered in-house for schools, cafés, and enterprises.',
  },
];

export const AboutHomeSection: React.FC<AboutHomeSectionProps> = ({
  onOpenAbout,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeLayer, setActiveLayer] = useState<StackLayerId>('cloud');
  const [activePurpose, setActivePurpose] = useState<'mission' | 'vision'>(
    'mission'
  );

  const currentLayer =
    STACK_LAYERS.find((l) => l.id === activeLayer) ?? STACK_LAYERS[0];
  const currentPurpose =
    PURPOSE_TABS.find((p) => p.id === activePurpose) ?? PURPOSE_TABS[0];
  const LayerIcon = currentLayer.icon;
  const PurposeIcon = currentPurpose.icon;

  return (
    <section
      id="about"
      className="relative w-full bg-[#EEF0DC] text-[#1E261D] border-t border-[#1E261D]/10 py-16 sm:py-20 lg:min-h-[100svh] lg:flex lg:items-center px-5 sm:px-8 overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 65% 50% at 15% 15%, rgba(120, 149, 117, 0.14) 0%, rgba(238, 240, 220, 0) 70%)',
      }}
    >
      <div className="relative z-10 max-w-7xl w-full mx-auto space-y-8">
        {/* Top Editorial Header */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#1E261D]/12"
        >
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5F7A5C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#789575]" />
              Elldo Tech · Software &amp; Edge Systems
            </span>
            <h2 className="font-poster-block uppercase tracking-[0.02em] text-4xl sm:text-5xl lg:text-[56px] leading-[1.02] text-[#1E261D]">
              About{' '}
              <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                Us
              </span>
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 lg:max-w-xl">
            <p className="text-sm sm:text-base text-[#3F4A3D] leading-relaxed">
              We bridge cloud software with real-world hardware—building ERP,
              POS, and biometric automation that teams actually enjoy using.
            </p>
            {onOpenAbout && (
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex items-center gap-2.5 px-5 py-3 rounded-full bg-[#243023] text-[#E5E8CE] text-sm font-semibold hover:bg-[#789575] hover:text-white transition-colors cursor-pointer group shrink-0 self-start sm:self-center shadow-sm"
              >
                <span>Read More</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </motion.div>

        {/* 12-Column Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* A: Deep Forest Anchor Card — Interactive Stack Bridge (7 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-3xl bg-[#1E261D] text-[#E5E8CE] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_20px_50px_-24px_rgba(30,38,29,0.45)]"
          >
            {/* Stack Layer Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Elldo Tech architecture layers"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.06] border border-white/10"
              >
                {STACK_LAYERS.map((layer) => {
                  const isActive = layer.id === activeLayer;
                  return (
                    <button
                      key={layer.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveLayer(layer.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'text-[#1E261D]'
                          : 'text-[#E5E8CE]/70 hover:text-[#E5E8CE]'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="about-stack-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-[#93AF90]"
                        />
                      )}
                      <span className="relative z-10">{layer.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="w-10 h-10 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-[#93AF90]">
                <LayerIcon className="w-4 h-4" />
              </span>
            </div>

            {/* Active Layer Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentLayer.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#93AF90]">
                    {currentLayer.eyebrow}
                  </p>
                  <h3 className="font-hero-display text-2xl sm:text-[28px] font-semibold leading-[1.2] text-[#F4F6E8]">
                    {currentLayer.title}
                  </h3>
                  <p className="text-sm text-[#E5E8CE]/75 leading-relaxed max-w-xl">
                    {currentLayer.description}
                  </p>
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/10">
                  <div className="flex flex-wrap gap-2">
                    {currentLayer.chips.map((chip) => (
                      <span
                        key={chip}
                        className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-xs font-medium text-[#E5E8CE]/90"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>

                  <div className="text-right">
                    <span className="block font-poster-block text-2xl text-[#93AF90] leading-none tabular-nums">
                      {currentLayer.metric}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.14em] text-[#E5E8CE]/60">
                      {currentLayer.metricLabel}
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* B: Sage Accent Card — Interactive Mission / Vision Switcher (5 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 relative overflow-hidden rounded-3xl bg-[#789575] text-[#1E261D] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_20px_50px_-24px_rgba(30,38,29,0.28)]"
          >
            {/* Watermark Icon */}
            <PurposeIcon
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -bottom-6 w-40 h-40 text-[#1E261D]/[0.08]"
            />

            {/* Mission / Vision Toggle */}
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Mission and Vision"
                className="inline-flex items-center gap-1 p-1 rounded-full bg-[#1E261D]/12"
              >
                {PURPOSE_TABS.map((tab) => {
                  const isActive = tab.id === activePurpose;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActivePurpose(tab.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#1E261D] text-[#E5E8CE]'
                          : 'text-[#1E261D]/80 hover:text-[#1E261D]'
                      }`}
                    >
                      {tab.index} · {tab.label}
                    </button>
                  );
                })}
              </div>

              <span className="w-9 h-9 rounded-full bg-[#1E261D]/12 flex items-center justify-center text-[#1E261D]">
                <PurposeIcon className="w-4 h-4" />
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentPurpose.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-10 space-y-2.5"
              >
                <h3 className="font-poster-block uppercase tracking-[0.02em] text-2xl sm:text-[28px] leading-[1.12] text-[#1E261D]">
                  {currentPurpose.headline}{' '}
                  <span className="block font-hero-display normal-case font-light tracking-[-0.02em] text-[#F4F6E8]">
                    {currentPurpose.accent}
                  </span>
                </h3>
                <p className="text-sm text-[#1E261D]/85 leading-relaxed">
                  {currentPurpose.body}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* C: Proof Metrics Strip (5 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 rounded-3xl bg-[#E5E8CE] border border-[#1E261D]/10 p-6 grid grid-cols-3 gap-4 items-center"
          >
            <div className="space-y-1">
              <span className="block font-poster-block text-3xl sm:text-4xl text-[#1E261D] leading-none tabular-nums">
                04
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5F7A5C]">
                ERP Portals
              </span>
            </div>
            <div className="space-y-1 border-l border-[#1E261D]/10 pl-4">
              <span className="block font-poster-block text-3xl sm:text-4xl text-[#1E261D] leading-none tabular-nums">
                0.3s
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5F7A5C]">
                RFID Tap
              </span>
            </div>
            <div className="space-y-1 border-l border-[#1E261D]/10 pl-4">
              <span className="block font-poster-block text-3xl sm:text-4xl text-[#1E261D] leading-none tabular-nums">
                24/7
              </span>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#5F7A5C]">
                Edge Sync
              </span>
            </div>
          </motion.div>

          {/* D: Core Engineering Pillars (7 cols) */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 rounded-3xl bg-[#E5E8CE] border border-[#1E261D]/10 p-6 grid grid-cols-1 sm:grid-cols-3 gap-5"
          >
            {CORE_PILLARS.map((pillar, idx) => (
              <div
                key={pillar.num}
                className={`space-y-1.5 ${
                  idx > 0
                    ? 'sm:border-l sm:border-[#1E261D]/10 sm:pl-5 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#1E261D]/10'
                    : ''
                }`}
              >
                <span className="inline-block text-[11px] font-bold tracking-[0.16em] text-[#789575] tabular-nums">
                  {pillar.num}
                </span>
                <h4 className="font-hero-display text-base font-bold text-[#1E261D]">
                  {pillar.title}
                </h4>
                <p className="text-xs text-[#3F4A3D] leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
