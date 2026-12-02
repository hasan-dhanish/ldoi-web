import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const STEPS = [
  {
    number: '01',
    title: 'Centralise',
    description:
      'Bring school operations into one platform — uniting student records, faculty schedules, attendance, and billing.',
  },
  {
    number: '02',
    title: 'Automate',
    description:
      'Reduce repetitive administrative work with instant attendance notifications, automated fee receipts, and exam workflows.',
  },
  {
    number: '03',
    title: 'Grow',
    description:
      'Make better decisions with meaningful insights across academic performance, daily attendance, and campus finance.',
  },
];

export const HowItWorksSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="py-24 px-4 sm:px-8 bg-[#F1F4F4] border-t border-[#294B56]/10"
    >
      <div className="max-w-6xl mx-auto space-y-14">
        <div className="max-w-2xl space-y-3">
          <span className="text-[12px] font-semibold uppercase tracking-widest text-[#0876A9]">
            Implementation
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#092A2A]">
            Designed for calm adoption from day one.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step, index) => (
            <motion.div
              key={step.number}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.5,
                delay: index * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="bg-white rounded-2xl p-7 border border-[#294B56]/15 shadow-xs flex flex-col justify-between gap-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif-editorial text-5xl text-[#0876A9] leading-none">
                  {step.number}
                </span>
                <span className="h-px flex-1 ml-4 bg-[#294B56]/15" />
              </div>

              <div className="space-y-2.5">
                <h3 className="text-xl font-bold text-[#092A2A]">
                  {step.number} — {step.title}
                </h3>
                <p className="text-[15px] text-[#294B56] leading-relaxed">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
