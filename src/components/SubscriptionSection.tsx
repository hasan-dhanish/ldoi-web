import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, SlidersHorizontal, Sparkles } from 'lucide-react';

export type BillingCycle = 'monthly' | 'annual';

export interface SubscriptionPlan {
  id: 'basic' | 'pro' | 'premium';
  name: string;
  tagline: string;
  monthlyPrice: string;
  annualPrice: string;
  capacity: string;
  featured?: boolean;
  badge?: string;
  features: string[];
}

const PLANS: SubscriptionPlan[] = [
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'Essential digital operations for growing primary schools.',
    monthlyPrice: '₹4,999',
    annualPrice: '₹3,999',
    capacity: 'Up to 500 students',
    features: [
      'Admin & Teacher web portals',
      'Daily attendance & timetable planner',
      'Digital fee ledger & instant receipts',
      'Student directory & announcements',
      'Standard email support',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Complete 4-portal campus OS with automated parent updates.',
    monthlyPrice: '₹9,999',
    annualPrice: '₹7,999',
    capacity: 'Up to 1,500 students',
    featured: true,
    badge: 'Most Popular',
    features: [
      'All 4 portals (Admin, Teacher, Parent, Student)',
      'Everything in Basic + Exam & Report Cards',
      'Automated WhatsApp & SMS attendance/fee alerts',
      'Library, inventory & transport routing',
      'Priority onboarding & live chat support',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Multi-branch scale with native RFID & biometric hardware sync.',
    monthlyPrice: '₹17,999',
    annualPrice: '₹14,499',
    capacity: 'Unlimited students · Multi-branch',
    badge: 'Hardware Ready',
    features: [
      'Everything in Pro across unlimited branches',
      'Direct Biometric & RFID gate attendance sync',
      'Smart bell & hardware relay controller support',
      'White-label school app & custom domain',
      'Dedicated engineer & 24/7 SLA support',
    ],
  },
];

interface EstimateOption {
  label: string;
  monthlyAdd: number;
}

const STUDENT_BANDS: EstimateOption[] = [
  { label: '< 300', monthlyAdd: 3500 },
  { label: '300 – 800', monthlyAdd: 6000 },
  { label: '800 – 1,500', monthlyAdd: 9000 },
  { label: '> 1,500', monthlyAdd: 13500 },
];

const STAFF_BANDS: EstimateOption[] = [
  { label: '< 25', monthlyAdd: 0 },
  { label: '25 – 75', monthlyAdd: 800 },
  { label: '75 – 150', monthlyAdd: 1600 },
  { label: '> 150', monthlyAdd: 2800 },
];

const CAMPUS_BANDS: EstimateOption[] = [
  { label: '1 Campus', monthlyAdd: 0 },
  { label: '2 – 3 Branches', monthlyAdd: 2500 },
  { label: '> 3 Branches', monthlyAdd: 5500 },
];

const ADDON_MODULES: EstimateOption[] = [
  { label: 'WhatsApp & SMS Alerts', monthlyAdd: 1000 },
  { label: 'RFID / Biometric Gate Sync', monthlyAdd: 1800 },
  { label: 'Transport & GPS', monthlyAdd: 1200 },
  { label: 'White-Label App', monthlyAdd: 2000 },
];

interface SubscriptionSectionProps {
  onSelectPlan?: (summary: string, billing: BillingCycle) => void;
}

export const SubscriptionSection: React.FC<SubscriptionSectionProps> = ({
  onSelectPlan,
}) => {
  const [billing, setBilling] = useState<BillingCycle>('annual');
  const [studentBandIdx, setStudentBandIdx] = useState(1);
  const [staffBandIdx, setStaffBandIdx] = useState(1);
  const [campusBandIdx, setCampusBandIdx] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([
    'WhatsApp & SMS Alerts',
  ]);
  const prefersReducedMotion = useReducedMotion();

  const toggleAddon = (label: string) => {
    setSelectedAddons((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label]
    );
  };

  const addonTotal = ADDON_MODULES.filter((a) =>
    selectedAddons.includes(a.label)
  ).reduce((sum, a) => sum + a.monthlyAdd, 0);

  const rawMonthlyEstimate =
    STUDENT_BANDS[studentBandIdx].monthlyAdd +
    STAFF_BANDS[staffBandIdx].monthlyAdd +
    CAMPUS_BANDS[campusBandIdx].monthlyAdd +
    addonTotal;

  const estimatedMonthly =
    billing === 'annual'
      ? Math.round((rawMonthlyEstimate * 0.8) / 100) * 100
      : rawMonthlyEstimate;

  const formattedEstimate = `₹${estimatedMonthly.toLocaleString('en-IN')}`;

  const handleChoose = (plan: SubscriptionPlan) => {
    onSelectPlan?.(
      `Interested in the School ERP ${plan.name} plan (${billing} billing).`,
      billing
    );
    document.getElementById('final-cta')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRequestCustom = () => {
    const addonsText =
      selectedAddons.length > 0 ? selectedAddons.join(', ') : 'Core ERP';
    const summary = `Custom School ERP Estimate: ${STUDENT_BANDS[studentBandIdx].label} students, ${STAFF_BANDS[staffBandIdx].label} staff, ${CAMPUS_BANDS[campusBandIdx].label}, add-ons [${addonsText}] — ~${formattedEstimate}/mo (${billing}).`;
    onSelectPlan?.(summary, billing);
    document.getElementById('final-cta')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="pricing"
      className="relative w-full bg-[#09090B] text-[#F8FAFC] border-t border-white/10 py-24 sm:py-28 px-4 sm:px-8 overflow-hidden"
    >
      {/* Subtle emerald ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 w-[680px] h-[320px] rounded-full bg-[#064E3B]/25 blur-[120px]"
      />

      <div className="relative max-w-6xl mx-auto space-y-14">
        {/* Header + Billing Switch */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#10B981]">
              Subscription Plans
            </p>
            <h2 className="font-hero-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#F8FAFC]">
              Simple pricing for{' '}
              <span className="font-serif-editorial italic font-normal text-[#D9FF43]">
                every campus scale.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed">
              Transparent monthly or annual subscriptions with full onboarding,
              cloud backups, and zero per-user hidden fees.
            </p>
          </div>

          {/* Monthly / Annual Toggle */}
          <div
            role="group"
            aria-label="Billing cycle"
            className="inline-flex items-center gap-1 self-start md:self-auto rounded-full bg-white/[0.06] border border-white/12 p-1 text-xs font-semibold"
          >
            <button
              type="button"
              onClick={() => setBilling('monthly')}
              className={`px-4 py-2 rounded-full transition-colors cursor-pointer ${
                billing === 'monthly'
                  ? 'bg-[#F8FAFC] text-[#09090B]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling('annual')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full transition-colors cursor-pointer ${
                billing === 'annual'
                  ? 'bg-[#D9FF43] text-[#09090B]'
                  : 'text-white/75 hover:text-white'
              }`}
            >
              <span>Annual</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  billing === 'annual'
                    ? 'bg-[#09090B]/15 text-[#09090B]'
                    : 'bg-[#10B981]/20 text-[#10B981]'
                }`}
              >
                Save 20%
              </span>
            </button>
          </div>
        </motion.div>

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan, idx) => {
            const price =
              billing === 'annual' ? plan.annualPrice : plan.monthlyPrice;
            const isFeatured = Boolean(plan.featured);

            return (
              <motion.div
                key={plan.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`relative rounded-3xl p-7 sm:p-8 flex flex-col justify-between transition-colors ${
                  isFeatured
                    ? 'bg-gradient-to-b from-[#064E3B]/55 to-[#0B1612] border border-[#D9FF43]/45 shadow-[0_24px_60px_-20px_rgba(217,255,67,0.18)]'
                    : 'bg-white/[0.03] border border-white/10 hover:border-white/20'
                }`}
              >
                <div className="space-y-6">
                  {/* Plan Header + Badge */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-hero-display text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        {plan.name}
                      </h3>
                      {plan.badge && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                            isFeatured
                              ? 'bg-[#D9FF43] text-[#09090B]'
                              : 'bg-white/10 text-white/85 border border-white/10'
                          }`}
                        >
                          {isFeatured && <Sparkles className="w-3 h-3" />}
                          <span>{plan.badge}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-white/65 leading-relaxed">
                      {plan.tagline}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="pt-4 border-t border-white/10">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-hero-display text-4xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                        {price}
                      </span>
                      <span className="text-xs text-white/55">/ month</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-[#10B981]">
                      {plan.capacity}
                      {billing === 'annual' ? ' · Billed annually' : ''}
                    </p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 pt-2">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-white/85"
                      >
                        <Check
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isFeatured ? 'text-[#D9FF43]' : 'text-[#10B981]'
                          }`}
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* CTA */}
                <button
                  type="button"
                  onClick={() => handleChoose(plan)}
                  className={`mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer group ${
                    isFeatured
                      ? 'bg-[#D9FF43] text-[#09090B] hover:bg-[#F8FAFC]'
                      : 'bg-white/10 text-[#F8FAFC] hover:bg-[#D9FF43] hover:text-[#09090B] border border-white/10'
                  }`}
                >
                  <span>Choose {plan.name}</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </motion.div>
            );
          })}
        </div>

        {/* Custom Plan Builder (Zero-Typing Quick Estimator) */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl bg-white/[0.03] border border-white/12 p-6 sm:p-8 lg:p-10"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Tap-Only Selectors */}
            <div className="lg:col-span-8 space-y-6">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#10B981]">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Customise Your Plan</span>
                </div>
                <h3 className="font-hero-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]">
                  Tap your campus size for an{' '}
                  <span className="font-serif-editorial italic font-normal text-[#D9FF43]">
                    instant rough estimate.
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Number of Students */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-white/70">
                    Number of Students
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STUDENT_BANDS.map((band, i) => {
                      const active = i === studentBandIdx;
                      return (
                        <button
                          key={band.label}
                          type="button"
                          onClick={() => setStudentBandIdx(i)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D9FF43] text-[#09090B]'
                              : 'bg-white/[0.06] text-white/80 hover:bg-white/12 border border-white/10'
                          }`}
                        >
                          {band.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Number of Staff */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-white/70">
                    Number of Staff
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STAFF_BANDS.map((band, i) => {
                      const active = i === staffBandIdx;
                      return (
                        <button
                          key={band.label}
                          type="button"
                          onClick={() => setStaffBandIdx(i)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D9FF43] text-[#09090B]'
                              : 'bg-white/[0.06] text-white/80 hover:bg-white/12 border border-white/10'
                          }`}
                        >
                          {band.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Campuses / Branches */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-white/70">
                  Campuses / Branches
                </p>
                <div className="flex flex-wrap gap-2">
                  {CAMPUS_BANDS.map((band, i) => {
                    const active = i === campusBandIdx;
                    return (
                      <button
                        key={band.label}
                        type="button"
                        onClick={() => setCampusBandIdx(i)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D9FF43] text-[#09090B]'
                            : 'bg-white/[0.06] text-white/80 hover:bg-white/12 border border-white/10'
                        }`}
                      >
                        {band.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Add-ons */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-white/70">
                  Modules &amp; Hardware Add-Ons
                </p>
                <div className="flex flex-wrap gap-2">
                  {ADDON_MODULES.map((addon) => {
                    const active = selectedAddons.includes(addon.label);
                    return (
                      <button
                        key={addon.label}
                        type="button"
                        onClick={() => toggleAddon(addon.label)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#064E3B] text-[#D9FF43] border border-[#10B981]/50'
                            : 'bg-white/[0.06] text-white/75 hover:bg-white/12 border border-white/10'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{addon.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Live Rough Estimate Card */}
            <div className="lg:col-span-4 rounded-2xl bg-gradient-to-b from-[#064E3B]/55 to-[#0B1612] border border-[#D9FF43]/35 p-6 sm:p-7 space-y-5">
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#10B981]">
                  Rough Estimate
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-hero-display text-4xl font-bold tracking-tight text-[#F8FAFC] tabular-nums">
                    ~{formattedEstimate}
                  </span>
                  <span className="text-xs text-white/60">/ month</span>
                </div>
                <p className="text-xs text-white/60">
                  {billing === 'annual'
                    ? 'Includes 20% annual billing discount'
                    : 'Billed monthly · Switch above to save 20%'}
                </p>
              </div>

              <div className="space-y-1.5 pt-3 border-t border-white/10 text-xs text-white/80">
                <div className="flex justify-between">
                  <span className="text-white/55">Students</span>
                  <span className="font-semibold">
                    {STUDENT_BANDS[studentBandIdx].label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Staff</span>
                  <span className="font-semibold">
                    {STAFF_BANDS[staffBandIdx].label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Campuses</span>
                  <span className="font-semibold">
                    {CAMPUS_BANDS[campusBandIdx].label}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Add-ons</span>
                  <span className="font-semibold">
                    {selectedAddons.length} selected
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRequestCustom}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold bg-[#D9FF43] text-[#09090B] hover:bg-[#F8FAFC] transition-colors cursor-pointer group"
              >
                <span>Get Custom Quote</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
