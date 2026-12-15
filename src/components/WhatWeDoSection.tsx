import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from 'framer-motion';
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardList,
  Hammer,
  Lightbulb,
  PhoneCall,
  Wrench,
} from 'lucide-react';

interface ProcessStep {
  num: string;
  tag: string;
  title: string;
  description: string;
  deliverable: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PROCESS_STEPS: ProcessStep[] = [
  {
    num: '01',
    tag: 'First Contact',
    title: 'Hop on a Call or Offline Meet',
    description:
      'We start with a quick call or schedule an in-person visit to your campus, café, or office to see how your team operates day to day.',
    deliverable: 'Intro call or on-site walkthrough',
    icon: PhoneCall,
  },
  {
    num: '02',
    tag: 'Discovery',
    title: 'Get Requirements & Understand the Problem',
    description:
      'We listen closely and map your real bottlenecks—manual attendance, billing queues, fee chasing, or disconnected devices—before planning a build.',
    deliverable: 'Clear problem & workflow map',
    icon: ClipboardList,
  },
  {
    num: '03',
    tag: 'Blueprint',
    title: 'Suggest Tailored Solutions',
    description:
      'We propose the right combination of cloud software, user portals, and RFID/biometric hardware tailored to your exact space and budget.',
    deliverable: 'Solution proposal & rollout plan',
    icon: Lightbulb,
  },
  {
    num: '04',
    tag: 'Confirmation & Build',
    title: 'Confirm & Begin Building',
    description:
      'Once we receive your confirmation, our engineers start building your software and configuring your edge hardware with transparent progress updates.',
    deliverable: 'Working software & configured hardware',
    icon: Hammer,
  },
  {
    num: '05',
    tag: 'Go Live',
    title: 'Schedule Completion Meet & Installation',
    description:
      'Upon completion, we schedule a final review meet, handle the full on-site or remote installation, and train your staff so launch day feels effortless.',
    deliverable: 'Live installation & team onboarding',
    icon: CalendarCheck,
  },
  {
    num: '06',
    tag: 'Refinement',
    title: 'Take Corrections & Fine-Tune',
    description:
      'After you start using the system, we gather your feedback, make any needed corrections or tweaks quickly, and stay with you for ongoing support.',
    deliverable: 'Polished system & dedicated support',
    icon: Wrench,
  },
];

export const WhatWeDoSection: React.FC = () => {
  const prefersReducedMotion = !!useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.65', 'end 0.75'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    mass: 0.4,
  });

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const clamped = Math.max(0, Math.min(0.999, latest));
    const idx = Math.floor(clamped * PROCESS_STEPS.length);
    setActiveIndex(idx);
  });

  const scrollToStep = (idx: number) => {
    const el = document.getElementById(`what-we-do-step-${idx}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      ref={sectionRef}
      id="what-we-do"
      className="relative w-full bg-[#E5E8CE] text-[#1E261D] border-t border-[#1E261D]/10 py-16 sm:py-24 px-5 sm:px-8"
    >
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* LEFT COLUMN: Sticky Header + Scroll-Synced Progress Tracker */}
        <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-7">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5F7A5C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#789575]" />
              What We Do · Step by Step
            </span>

            <h2 className="font-poster-block uppercase tracking-[0.02em] text-3xl sm:text-4xl lg:text-[46px] leading-[1.06] text-[#1E261D]">
              From first call to{' '}
              <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                live installation.
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#3F4A3D] leading-relaxed max-w-md">
              We don&apos;t just hand over software and disappear. Here&apos;s how
              we take every project from initial conversation to a polished,
              working system on your floor.
            </p>
          </div>

          {/* Interactive Scroll Progress Rail */}
          <div className="hidden lg:block relative pl-5 space-y-2.5">
            {/* Background Track */}
            <div
              aria-hidden="true"
              className="absolute left-[5px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#1E261D]/12"
            />
            {/* Animated Progress Fill */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? { scaleY: 1, transformOrigin: 'top' }
                  : { scaleY: smoothProgress, transformOrigin: 'top' }
              }
              className="absolute left-[5px] top-1.5 bottom-1.5 w-[2px] rounded-full bg-[#789575]"
            />

            {PROCESS_STEPS.map((step, idx) => {
              const isActive = idx === activeIndex;
              const isPassed = idx < activeIndex;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => scrollToStep(idx)}
                  className="group relative flex items-center gap-3 w-full text-left py-1 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`absolute -left-5 w-3 h-3 rounded-full border-2 transition-all duration-200 ${
                      isActive
                        ? 'bg-[#789575] border-[#789575] scale-110'
                        : isPassed
                          ? 'bg-[#243023] border-[#243023]'
                          : 'bg-[#E5E8CE] border-[#1E261D]/25 group-hover:border-[#789575]'
                    }`}
                  />
                  <span
                    className={`text-xs font-bold tabular-nums transition-colors ${
                      isActive ? 'text-[#5F7A5C]' : 'text-[#3F4A3D]/65'
                    }`}
                  >
                    {step.num}
                  </span>
                  <span
                    className={`text-xs sm:text-[13px] font-medium transition-colors truncate ${
                      isActive
                        ? 'text-[#1E261D] font-semibold'
                        : 'text-[#3F4A3D] group-hover:text-[#1E261D]'
                    }`}
                  >
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT COLUMN: Scroll-Animated Step Cards */}
        <div className="lg:col-span-7 space-y-5">
          {PROCESS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === activeIndex;

            return (
              <motion.div
                key={step.num}
                id={`what-we-do-step-${idx}`}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.98 }
                }
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`rounded-3xl p-6 sm:p-8 border transition-all duration-300 ${
                  isActive
                    ? 'bg-[#1E261D] text-[#E5E8CE] border-[#1E261D] shadow-[0_24px_60px_-24px_rgba(30,38,29,0.45)]'
                    : 'bg-[#EEF0DC] text-[#1E261D] border-[#1E261D]/10 shadow-[0_14px_34px_-22px_rgba(30,38,29,0.14)]'
                }`}
              >
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold tabular-nums transition-colors ${
                        isActive
                          ? 'bg-[#789575] text-white'
                          : 'bg-[#E5E8CE] text-[#1E261D]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
                        isActive ? 'text-[#93AF90]' : 'text-[#5F7A5C]'
                      }`}
                    >
                      {step.tag}
                    </span>
                  </div>

                  <span
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-white/10 text-[#93AF90]'
                        : 'bg-[#E5E8CE] text-[#1E261D]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                </div>

                <h3
                  className={`font-poster-block uppercase tracking-[0.02em] text-xl sm:text-2xl mb-2 ${
                    isActive ? 'text-[#F4F6E8]' : 'text-[#1E261D]'
                  }`}
                >
                  {step.title}
                </h3>

                <p
                  className={`text-sm leading-relaxed mb-4 ${
                    isActive ? 'text-[#E5E8CE]/80' : 'text-[#3F4A3D]'
                  }`}
                >
                  {step.description}
                </p>

                <div
                  className={`pt-3.5 border-t flex items-center gap-2 text-xs font-medium ${
                    isActive
                      ? 'border-white/10 text-[#E5E8CE]/90'
                      : 'border-[#1E261D]/10 text-[#1E261D]/80'
                  }`}
                >
                  <CheckCircle2
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive ? 'text-[#93AF90]' : 'text-[#789575]'
                    }`}
                  />
                  <span>{step.deliverable}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
