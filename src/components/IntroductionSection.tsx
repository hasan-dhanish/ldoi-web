import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Layers, ShieldCheck, ArrowUpRight } from 'lucide-react';

interface IntroductionSectionProps {
  onOpenInteractiveDemo: () => void;
}

export const IntroductionSection: React.FC<IntroductionSectionProps> = ({
  onOpenInteractiveDemo,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="introduction"
      className="py-24 sm:py-32 px-4 sm:px-8 text-[#F8FAFC]"
      style={{
        background:
          'linear-gradient(180deg, #064E3B 0%, #09090B 52%, #064E3B 100%)',
      }}
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Editorial Copy & Stakeholder Highlights */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#D9FF43]">
            <Layers className="w-4 h-4" />
            <span>The Platform</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-[#F8FAFC]">
            Everything Your School Needs.{' '}
            <span className="font-serif-editorial italic font-normal text-[#D9FF43] text-[1.08em]">
              One Connected Platform.
            </span>
          </h2>

          <p className="text-base sm:text-[17px] text-[#F8FAFC]/80 leading-relaxed">
            Schools often rely on disconnected spreadsheets, paper registers, and
            separate billing tools. LDOI brings academic records, daily
            attendance, fee collection, and campus communication into one
            coherent workspace designed for clarity.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-[#F8FAFC]/[0.06] border border-[#E2E8F0]/15 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                <span>Unified Records</span>
              </div>
              <p className="text-[13px] text-white/75 leading-snug">
                Every student, class, and invoice stays synchronized across
                departments.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC]/[0.06] border border-[#E2E8F0]/15 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#F8FAFC]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>Role-Based Access</span>
              </div>
              <p className="text-[13px] text-[#F8FAFC]/75 leading-snug">
                Dedicated workspaces for principals, teachers, parents, and
                students.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenInteractiveDemo}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#10B981] hover:bg-[#059669] text-[#F8FAFC] border border-[#F8FAFC]/20 shadow-md transition-colors cursor-pointer"
            >
              <span>Launch Interactive Workspace</span>
              <ArrowUpRight className="w-4 h-4 text-[#D9FF43]" />
            </button>
          </div>
        </motion.div>

        {/* Right: Architectural Photography + Overlapping Product UI Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6 relative"
        >
          <div className="rounded-2xl overflow-hidden border border-[#E2E8F0]/20 shadow-2xl bg-[#09090B] aspect-[4/3]">
            <img
              src="images/campus-courtyard.jpg"
              alt="Sunlit contemporary school courtyard and glass walkway"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Floating HTML/CSS Product UI Preview */}
          <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-left-6 w-full sm:w-80 rounded-xl bg-[#09090B]/92 backdrop-blur-md border border-[#E2E8F0]/20 shadow-2xl p-4 space-y-3 text-[#F8FAFC]">
            <div className="flex items-center justify-between border-b border-white/15 pb-2">
              <span className="text-[12px] font-bold text-[#F8FAFC]">
                Campus Operations Sync
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#10B981]">
                <span className="w-1.5 h-1.5 rounded-sm bg-[#10B981]" />
                Connected
              </span>
            </div>

            <div className="space-y-2 text-[12px]">
              <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-white/[0.08]">
                <span className="text-white/80 font-medium">
                  Morning Roll Call
                </span>
                <span className="font-semibold text-[#F8FAFC]">Synced</span>
              </div>
              <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-white/[0.08]">
                <span className="text-white/80 font-medium">
                  Term 2 Fee Receipts
                </span>
                <span className="font-semibold text-[#D9FF43]">Automated</span>
              </div>
              <div className="flex items-center justify-between py-1.5 px-2.5 rounded-md bg-white/[0.08]">
                <span className="text-white/80 font-medium">
                  Overdue Alerts
                </span>
                <span className="font-semibold text-[#FCA5A5]">Flagged</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
