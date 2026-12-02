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
      className="py-24 sm:py-32 px-4 sm:px-8 bg-[#F8F9F8] text-[#092A2A]"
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
          <div className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-widest text-[#0876A9]">
            <Layers className="w-4 h-4" />
            <span>The Platform</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight leading-[1.12] text-[#092A2A]">
            Everything Your School Needs.{' '}
            <span className="font-serif-editorial italic font-normal text-[#0876A9] text-[1.08em]">
              One Connected Platform.
            </span>
          </h2>

          <p className="text-base sm:text-[17px] text-[#294B56] leading-relaxed">
            Schools often rely on disconnected spreadsheets, paper registers, and
            separate billing tools. LDOI brings academic records, daily
            attendance, fee collection, and campus communication into one
            coherent workspace designed for clarity.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-xl bg-white border border-[#294B56]/15 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#092A2A]">
                <CheckCircle2 className="w-4 h-4 text-[#0876A9]" />
                <span>Unified Records</span>
              </div>
              <p className="text-[13px] text-[#294B56] leading-snug">
                Every student, class, and invoice stays synchronized across
                departments.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white border border-[#294B56]/15 space-y-1.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#092A2A]">
                <ShieldCheck className="w-4 h-4 text-[#092A2A]" />
                <span>Role-Based Access</span>
              </div>
              <p className="text-[13px] text-[#294B56] leading-snug">
                Dedicated workspaces for principals, teachers, parents, and
                students.
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenInteractiveDemo}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold bg-[#092A2A] hover:bg-[#0E3838] text-white transition-colors cursor-pointer"
            >
              <span>Launch Interactive Workspace</span>
              <ArrowUpRight className="w-4 h-4 text-[#38BDF8]" />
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
          <div className="rounded-2xl overflow-hidden border border-[#294B56]/15 shadow-xl bg-[#294B56]/10 aspect-[4/3]">
            <img
              src="images/campus-courtyard.jpg"
              alt="Sunlit contemporary school courtyard and glass walkway"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Floating HTML/CSS Product UI Preview */}
          <div className="mt-4 sm:mt-0 sm:absolute sm:-bottom-8 sm:-left-6 w-full sm:w-80 rounded-xl bg-white/95 backdrop-blur-md border border-[#294B56]/20 shadow-2xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <span className="text-[12px] font-bold text-[#092A2A]">
                Campus Operations Sync
              </span>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#0876A9]">
                <span className="w-1.5 h-1.5 rounded-sm bg-[#0876A9]" />
                Connected
              </span>
            </div>

            <div className="space-y-2 text-[12px]">
              <div className="flex items-center justify-between py-1 px-2 rounded-md bg-[#F1F4F4]">
                <span className="text-[#294B56] font-medium">
                  Morning Roll Call
                </span>
                <span className="font-semibold text-[#092A2A]">Synced</span>
              </div>
              <div className="flex items-center justify-between py-1 px-2 rounded-md bg-[#F1F4F4]">
                <span className="text-[#294B56] font-medium">
                  Term 2 Fee Receipts
                </span>
                <span className="font-semibold text-[#0876A9]">Automated</span>
              </div>
              <div className="flex items-center justify-between py-1 px-2 rounded-md bg-[#F1F4F4]">
                <span className="text-[#294B56] font-medium">
                  Overdue Alerts
                </span>
                <span className="font-semibold text-[#A90000]">Flagged</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
