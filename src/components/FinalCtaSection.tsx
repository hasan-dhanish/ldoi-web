import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ChevronDown } from 'lucide-react';

const SCHOOL_NEED_OPTIONS = [
  'a full campus ERP',
  'attendance & RFID sync',
  'fee & billing automation',
  'a live principal walkthrough',
];

const COMPANY_NEED_OPTIONS = [
  'LDOI School ERP',
  'POS & billing systems',
  'RFID & biometric hardware',
  'a custom enterprise rollout',
];

interface FinalCtaSectionProps {
  variant?: 'school-erp' | 'company';
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  variant = 'school-erp',
}) => {
  const needOptions =
    variant === 'company' ? COMPANY_NEED_OPTIONS : SCHOOL_NEED_OPTIONS;
  const prefersReducedMotion = useReducedMotion();
  const [contactName, setContactName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [selectedNeed, setSelectedNeed] = useState(needOptions[0]);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !schoolName.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setContactName('');
    setSchoolName('');
    setSelectedNeed(needOptions[0]);
  };

  const isCompany = variant === 'company';

  return (
    <section
      id="final-cta"
      className="pt-16 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-8 scroll-mt-20"
      style={{
        background:
          'linear-gradient(180deg, #F8FAFC 0%, #F8FAFC 42%, #09090B 42%, #09090B 100%)',
      }}
    >
      <motion.div
        id="contact"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="max-w-5xl mx-auto rounded-3xl bg-[#09090B] text-[#F8FAFC] border border-white/15 shadow-2xl overflow-hidden p-8 sm:p-14 md:p-16"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(6, 78, 59, 0.55) 0%, rgba(9, 9, 11, 0) 70%)',
        }}
      >
        {submitted ? (
          <div className="py-6 space-y-5 max-w-xl">
            <div className="w-11 h-11 rounded-2xl bg-[#064E3B] border border-[#10B981]/35 text-[#D9FF43] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#10B981]">
                Demo Scheduled
              </p>
              <h2 className="font-hero-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
                Thanks, {contactName}.{' '}
                <span className="font-serif-editorial italic font-normal text-[#D9FF43]">
                  We&apos;ll see {schoolName} soon.
                </span>
              </h2>
              <p className="text-sm sm:text-base text-white/70 leading-relaxed">
                Our campus onboarding team received your request for{' '}
                <span className="text-white font-medium">{selectedNeed}</span>{' '}
                and will reply shortly with tailored walkthrough slots.
              </p>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#064E3B] hover:bg-[#053E2F] text-[#F8FAFC] border border-[#10B981]/35 transition-colors cursor-pointer"
            >
              <span>Send Another Request</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#D9FF43]" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8 max-w-3xl">
            {/* Eyebrow + Editorial 2-line Heading */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#10B981]">
                {isCompany ? 'Contact Us' : 'Book a Demo'}
              </p>
              <h2 className="font-hero-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#F8FAFC]">
                {isCompany
                  ? "Let's build your"
                  : "Let's give your campus"}
                <span className="block font-serif-editorial italic font-normal text-[#D9FF43] text-[1.08em] mt-0.5">
                  {isCompany ? 'connected stack' : 'its calm desk'}
                </span>
              </h2>
            </div>

            {/* Conversational Fill-in-the-Blank Sentence */}
            <div className="font-hero-display text-xl sm:text-[28px] font-semibold leading-[1.8] text-[#F8FAFC]/95">
              <span>Hi LDOI, I&apos;m </span>
              <input
                id="contact-name"
                name="contactName"
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="your name"
                aria-label="Your name"
                className="inline-block w-40 sm:w-52 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/65 transition-colors"
              />
              <span>,</span>
              <br className="hidden sm:inline" />
              <span> from </span>
              <input
                id="contact-school"
                name="schoolName"
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder={
                  variant === 'company' ? 'your organization' : 'your school'
                }
                aria-label={
                  variant === 'company' ? 'Your organization' : 'Your school'
                }
                className="inline-block w-44 sm:w-56 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/65 transition-colors"
              />
              <span>. I&apos;m looking</span>
              <br className="hidden sm:inline" />
              <span> for </span>
              <span className="relative inline-flex items-center border-b border-white/25 focus-within:border-[#D9FF43] transition-colors">
                <select
                  id="contact-need"
                  name="selectedNeed"
                  value={selectedNeed}
                  onChange={(e) => setSelectedNeed(e.target.value)}
                  aria-label="What you are looking for"
                  className="appearance-none bg-transparent pr-8 pl-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] focus:outline-none cursor-pointer"
                >
                  {needOptions.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="bg-[#09090B] text-[#F8FAFC] not-italic font-sans text-sm"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#D9FF43] pointer-events-none absolute right-1" />
              </span>
              <span>.</span>
            </div>

            {/* Primary CTA + Direct Links */}
            <div className="space-y-4 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#F8FAFC] hover:bg-[#D9FF43] text-[#09090B] shadow-lg transition-colors cursor-pointer"
              >
                <span>Request Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-white/55">
                We&apos;ll reply with ideas, a rollout plan, and live walkthrough
                times.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-6 text-xs font-medium text-white/80">
                <a
                  href="mailto:hello@ldoi.in?subject=LDOI%20School%20ERP%20Demo"
                  className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                >
                  hello@ldoi.in
                </a>
                <a
                  href="#erp-preview"
                  className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                >
                  Explore Live Workspace
                </a>
              </div>
            </div>
          </form>
        )}
      </motion.div>
    </section>
  );
};
