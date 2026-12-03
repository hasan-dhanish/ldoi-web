import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface FinalCtaSectionProps {
  onScheduleDemo: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onScheduleDemo,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="final-cta"
      className="py-24 sm:py-32 px-4 sm:px-8 bg-[#09090B] text-[#F8FAFC] relative overflow-hidden"
    >
      {/* Subtle Emerald atmospheric depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full opacity-25 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(16, 185, 129, 0.55) 0%, transparent 70%)',
        }}
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 max-w-4xl mx-auto text-center space-y-6"
      >
        <h2 className="text-3xl sm:text-5xl font-bold tracking-tight leading-[1.1]">
          Your School Deserves a{' '}
          <span className="font-serif-editorial italic font-normal text-[#D9FF43] text-[1.06em]">
            Smarter Way
          </span>{' '}
          to Operate.
        </h2>

        <p className="max-w-xl mx-auto text-base sm:text-lg text-[#F8FAFC]/80 leading-relaxed">
          Discover how a connected School ERP can transform everyday school
          management.
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={onScheduleDemo}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg text-[15px] font-semibold bg-[#064E3B] hover:bg-[#053E2F] text-[#F8FAFC] border border-[#10B981]/35 shadow-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
          >
            <span>Schedule a Demo</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </section>
  );
};
