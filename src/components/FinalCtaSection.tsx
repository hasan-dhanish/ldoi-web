import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Mail,
} from 'lucide-react';
import { BookACallLottieButton } from './ui/BookACallLottieButton';
import KeycapOrb from './ui/keycap-orb';
import { CONTACT_ORB_KEYCAPS } from './ui/contact-orb-icons';
import {
  OWNER_EMAIL,
  OWNER_WHATSAPP_NUMBER,
  submitEnquiry,
  type EnquiryChannel,
} from '../lib/enquiry';

const SCHOOL_NEED_OPTIONS = [
  'a full campus ERP',
  'attendance & RFID sync',
  'fee & billing automation',
  'a live principal walkthrough',
];

const COMPANY_NEED_OPTIONS = [
  'Elldo School ERP',
  'POS & billing systems',
  'RFID & biometric hardware',
  'a custom enterprise rollout',
  'Custom enquiry',
];

export interface EnquiryPrefill {
  text: string;
  nonce: number;
}

interface FinalCtaSectionProps {
  variant?: 'school-erp' | 'company';
  prefillEnquiry?: EnquiryPrefill | null;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  variant = 'school-erp',
  prefillEnquiry,
}) => {
  const needOptions =
    variant === 'company' ? COMPANY_NEED_OPTIONS : SCHOOL_NEED_OPTIONS;
  const prefersReducedMotion = useReducedMotion();
  const [contactName, setContactName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [channel, setChannel] = useState<EnquiryChannel>('whatsapp');
  const [contactInfo, setContactInfo] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedNeed, setSelectedNeed] = useState(needOptions[0]);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isClickingCall, setIsClickingCall] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const pendingFallbackRef = useRef<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const companySectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress: contactScroll } = useScroll({
    target: companySectionRef,
    offset: ['start 0.55', 'end end'],
  });
  const contactRevealOpacity = useTransform(
    contactScroll,
    [0.05, 0.35],
    prefersReducedMotion ? [1, 1] : [0, 1]
  );
  const contactRevealY = useTransform(
    contactScroll,
    [0.05, 0.4],
    prefersReducedMotion ? [0, 0] : [50, 0]
  );
  const contactOrbScale = useTransform(
    contactScroll,
    [0.05, 0.4],
    prefersReducedMotion ? [1, 1] : [0.92, 1]
  );

  useEffect(() => {
    if (!prefillEnquiry || !prefillEnquiry.text.trim()) return;
    setNotes(prefillEnquiry.text.trim());
    setSelectedNeed(variant === 'company' ? 'Custom enquiry' : needOptions[0]);
    setSubmitted(false);
    setIsClickingCall(false);
  }, [prefillEnquiry, variant, needOptions]);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!contactName.trim() || !schoolName.trim() || !contactInfo.trim()) return;

    if (channel === 'email' && !contactInfo.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (channel === 'whatsapp' && contactInfo.replace(/\D/g, '').length < 7) {
      setSubmitError('Please enter a valid WhatsApp mobile number.');
      return;
    }

    if (variant === 'company') {
      setIsClickingCall(true);
      setCountdown(3);
      pendingFallbackRef.current = null;
    }

    const res = await submitEnquiry({
      channel,
      name: contactName.trim(),
      organization: schoolName.trim(),
      need: selectedNeed,
      contact: contactInfo.trim(),
      notes: notes.trim() || undefined,
      source: variant === 'company' ? 'Elldo Tech Home' : 'Elldo School ERP',
    });

    if (!res.ok) {
      setCountdown(null);
      setIsClickingCall(false);
      setSubmitError(res.error || 'Could not send enquiry. Please try again.');
      return;
    }

    if (res.mode === 'fallback' && res.fallbackUrl) {
      setFallbackUrl(res.fallbackUrl);
      pendingFallbackRef.current = res.fallbackUrl;
      if (variant !== 'company') {
        window.open(res.fallbackUrl, '_blank', 'noopener,noreferrer');
      }
    } else {
      setFallbackUrl(null);
      pendingFallbackRef.current = null;
    }

    if (variant !== 'company') {
      setSubmitted(true);
    }
  };

  useEffect(() => {
    if (countdown === null) return;
    if (countdown <= 0) {
      setCountdown(null);
      setSubmitted(true);
      if (pendingFallbackRef.current) {
        window.open(pendingFallbackRef.current, '_blank', 'noopener,noreferrer');
      }
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const handleReset = () => {
    setCountdown(null);
    pendingFallbackRef.current = null;
    setIsClickingCall(false);
    setSubmitted(false);
    setSubmitError(null);
    setFallbackUrl(null);
    setContactName('');
    setSchoolName('');
    setChannel('whatsapp');
    setContactInfo('');
    setNotes('');
    setSelectedNeed(needOptions[0]);
  };

  const isCompany = variant === 'company';

  return (
    <section
      ref={isCompany ? companySectionRef : undefined}
      id="final-cta"
      className={
        isCompany
          ? 'relative w-full lg:h-[200svh] bg-[#E5E8CE] text-[#1E261D] border-t border-[#1E261D]/10 scroll-mt-0'
          : 'pt-16 sm:pt-24 pb-12 sm:pb-16 px-4 sm:px-8 scroll-mt-20'
      }
      style={
        isCompany
          ? undefined
          : {
              background:
                'linear-gradient(180deg, #F8FAFC 0%, #F8FAFC 42%, #09090B 42%, #09090B 100%)',
            }
      }
    >
      <div
        className={
          isCompany
            ? 'relative lg:sticky lg:top-0 min-h-[100svh] lg:h-[100svh] w-full flex items-center pt-14 pb-8 sm:py-10 px-5 sm:px-8 overflow-hidden'
            : undefined
        }
      >
      {isCompany && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {/* Drifting Organic Sage & Cream Mesh Auras */}
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, 38, -24, 0],
                    y: [0, -28, 22, 0],
                    scale: [1, 1.08, 0.96, 1],
                  }
            }
            transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-28 -left-24 w-[520px] h-[520px] rounded-full bg-[#789575]/18 blur-[95px]"
          />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, -42, 28, 0],
                    y: [0, 32, -20, 0],
                    scale: [1, 0.94, 1.07, 1],
                  }
            }
            transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -bottom-32 right-[8%] w-[580px] h-[580px] rounded-full bg-[#93AF90]/20 blur-[110px]"
          />
          <motion.div
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    x: [0, 26, -30, 0],
                    y: [0, 20, -24, 0],
                  }
            }
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[22%] left-[38%] w-[420px] h-[420px] rounded-full bg-[#F7F9EC]/55 blur-[85px]"
          />

          {/* Abstract Flowing Contour Ribbons */}
          <motion.svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-70"
            animate={
              prefersReducedMotion
                ? undefined
                : {
                    y: [0, -12, 6, 0],
                    scale: [1, 1.02, 1],
                  }
            }
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          >
            <defs>
              <linearGradient id="contactFlow1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#789575" stopOpacity="0" />
                <stop offset="35%" stopColor="#789575" stopOpacity="0.22" />
                <stop offset="70%" stopColor="#93AF90" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#789575" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="contactFlow2" x1="100%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#F6F8EC" stopOpacity="0" />
                <stop offset="45%" stopColor="#F6F8EC" stopOpacity="0.65" />
                <stop offset="100%" stopColor="#F6F8EC" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M -120 640 C 220 460, 480 790, 820 560 C 1120 355, 1280 510, 1560 320"
              fill="none"
              stroke="url(#contactFlow1)"
              strokeWidth="2.5"
            />
            <path
              d="M -100 710 C 260 520, 520 840, 860 610 C 1160 405, 1310 560, 1580 370"
              fill="none"
              stroke="url(#contactFlow2)"
              strokeWidth="3.5"
            />
            <path
              d="M -140 240 C 180 380, 460 110, 780 290 C 1080 460, 1260 170, 1560 280"
              fill="none"
              stroke="url(#contactFlow1)"
              strokeWidth="2"
            />
            <path
              d="M -80 180 C 240 310, 500 60, 830 230 C 1120 380, 1300 120, 1560 210"
              fill="none"
              stroke="url(#contactFlow2)"
              strokeWidth="2.5"
            />
          </motion.svg>
        </div>
      )}

      <motion.div
        id="contact"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className={
          isCompany
            ? 'relative z-10 max-w-7xl w-full mx-auto'
            : 'max-w-5xl mx-auto rounded-3xl bg-[#09090B] text-[#F8FAFC] border border-white/15 shadow-2xl overflow-hidden p-8 sm:p-14 md:p-16'
        }
        style={
          isCompany
            ? undefined
            : {
                backgroundImage:
                  'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(6, 78, 59, 0.55) 0%, rgba(9, 9, 11, 0) 70%)',
              }
        }
      >
        {isCompany ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            {/* LEFT: Conversational Contact Form */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-6 space-y-5"
            >
              {/* Heading: Contact Us only */}
              <div>
                <h2 className="font-poster-block uppercase tracking-[0.02em] text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#1E261D]">
                  {submitted ? (
                    channel === 'whatsapp' ? (
                      <>
                        WhatsApp{' '}
                        <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                          Ready
                        </span>
                      </>
                    ) : (
                      <>
                        Email{' '}
                        <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                          Sent
                        </span>
                      </>
                    )
                  ) : (
                    <>
                      Contact{' '}
                      <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                        Us
                      </span>
                    </>
                  )}
                </h2>
              </div>

              {/* Fixed-Height Content Area so the Button Below Never Moves */}
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: contactRevealOpacity, y: contactRevealY }
                }
                className="min-h-[205px] sm:min-h-[220px] flex flex-col justify-center"
              >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="confirmed-copy"
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, y: 12, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, y: -12, scale: 0.98 }
                    }
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-4"
                  >
                    <p className="font-poster-block uppercase tracking-[0.02em] text-2xl sm:text-[32px] leading-[1.3] text-[#1E261D]">
                      {channel === 'whatsapp' ? (
                        <>
                          Opening WhatsApp,{' '}
                          <span className="font-hero-display normal-case font-light tracking-tight text-[#789575]">
                            we&apos;ll get right back.
                          </span>
                        </>
                      ) : (
                        <>
                          Message Delivered,{' '}
                          <span className="font-hero-display normal-case font-light tracking-tight text-[#789575]">
                            we&apos;ll get right back.
                          </span>
                        </>
                      )}
                    </p>
                    <p className="text-base sm:text-lg text-[#3F4A3D] leading-relaxed max-w-2xl">
                      Thanks,{' '}
                      <span className="text-[#1E261D] font-semibold">
                        {contactName}
                      </span>{' '}
                      ({schoolName}). We received your request for{' '}
                      <span className="text-[#1E261D] font-semibold">
                        {selectedNeed}
                      </span>{' '}
                      and will reply via{' '}
                      <span className="text-[#1E261D] font-semibold">
                        {channel === 'whatsapp' ? 'WhatsApp' : 'Email'}
                      </span>{' '}
                      at{' '}
                      <span className="text-[#1E261D] font-semibold">
                        {contactInfo}
                      </span>{' '}
                      shortly.
                    </p>
                    {fallbackUrl && (
                      <a
                        href={fallbackUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-xs font-semibold text-[#789575] underline underline-offset-4 hover:text-[#1E261D] transition-colors"
                      >
                        <span>
                          {channel === 'whatsapp'
                            ? 'Open pre-filled WhatsApp message →'
                            : 'Open in Email app →'}
                        </span>
                      </a>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="form-fields"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 10 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, y: -10, scale: 0.98 }
                    }
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="space-y-6"
                  >
                    {/* Conversational Fill-in-the-Blank Sentence */}
                    <div className="font-hero-display text-xl sm:text-[26px] font-semibold leading-[1.85] text-[#1E261D] text-left">
                      <span>Hi Elldo Tech, I&apos;m </span>
                      <input
                        id="contact-name"
                        name="contactName"
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        size={Math.max((contactName || 'your name').length + 1, 10)}
                        placeholder="your name"
                        aria-label="Your name"
                        className="inline-block w-auto min-w-[130px] max-w-full [field-sizing:content] bg-transparent border-b border-[#1E261D]/25 focus:border-[#789575] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#789575] placeholder:text-[#789575]/75 transition-colors"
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
                        size={Math.max((schoolName || 'your organization').length + 1, 16)}
                        placeholder="your organization"
                        aria-label="Your organization"
                        className="inline-block w-auto min-w-[160px] max-w-full [field-sizing:content] bg-transparent border-b border-[#1E261D]/25 focus:border-[#789575] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#789575] placeholder:text-[#789575]/75 transition-colors"
                      />
                      <span>. I&apos;m looking</span>
                      <br className="hidden sm:inline" />
                      <span> for </span>
                      <div
                        ref={dropdownRef}
                        className="relative inline-block align-baseline"
                      >
                        <button
                          type="button"
                          onClick={() => setDropdownOpen((o) => !o)}
                          aria-haspopup="listbox"
                          aria-expanded={dropdownOpen}
                          className="inline-flex items-center gap-2 bg-transparent border-b border-[#1E261D]/25 focus:border-[#789575] focus:outline-none pr-1 pl-1 pb-0.5 font-serif-editorial italic font-normal text-[#789575] cursor-pointer transition-colors"
                        >
                          <span>{selectedNeed}</span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#789575] transition-transform duration-200 ${
                              dropdownOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        {dropdownOpen && (
                          <div
                            role="listbox"
                            aria-label="What you are looking for"
                            className="absolute left-0 top-full mt-2 z-30 min-w-[270px] rounded-2xl bg-[#EEF0DC] border border-[#1E261D]/15 shadow-xl p-1.5 space-y-0.5 font-sans not-italic"
                          >
                            {needOptions.map((opt) => {
                              const isSelected = opt === selectedNeed;
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  role="option"
                                  aria-selected={isSelected}
                                  onClick={() => {
                                    setSelectedNeed(opt);
                                    setDropdownOpen(false);
                                  }}
                                  className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl text-left text-sm transition-colors cursor-pointer ${
                                    isSelected
                                      ? 'bg-[#789575]/18 text-[#1E261D] font-semibold'
                                      : 'text-[#1E261D] hover:bg-[#E5E8CE]'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {isSelected && (
                                    <Check className="w-3.5 h-3.5 text-[#789575] shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                      <span>.</span>
                      <br className="hidden sm:inline" />
                      <span> Reach me via </span>
                      <label
                        className="rocker rocker-small"
                        aria-label="Preferred contact channel: WhatsApp or Email"
                      >
                        <input
                          type="checkbox"
                          checked={channel === 'email'}
                          onChange={(e) => {
                            setChannel(e.target.checked ? 'email' : 'whatsapp');
                            setContactInfo('');
                            setSubmitError(null);
                          }}
                        />
                        <span className="switch-left" title="WhatsApp">
                          <svg
                            viewBox="0 0 24 24"
                            className="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.1"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                          >
                            <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                            <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                          </svg>
                        </span>
                        <span className="switch-right" title="Email">
                          <Mail className="w-4 h-4" strokeWidth={2.1} aria-hidden="true" />
                        </span>
                      </label>
                      <span> at </span>
                      <input
                        id="contact-info"
                        name="contactInfo"
                        type={channel === 'email' ? 'email' : 'tel'}
                        required
                        value={contactInfo}
                        onChange={(e) => setContactInfo(e.target.value)}
                        placeholder={
                          channel === 'email'
                            ? 'your email address'
                            : 'your WhatsApp number'
                        }
                        aria-label={
                          channel === 'email'
                            ? 'Your email address'
                            : 'Your WhatsApp mobile number'
                        }
                        className="inline-block w-52 sm:w-64 bg-transparent border-b border-[#1E261D]/25 focus:border-[#789575] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#789575] placeholder:text-[#789575]/75 transition-colors"
                      />
                      <span>.</span>
                    </div>

                    {submitError && (
                      <p className="text-xs sm:text-sm font-medium text-[#DC2626]">
                        {submitError}
                      </p>
                    )}

                    <div className="max-w-xl">
                      <input
                        id="contact-notes"
                        name="notes"
                        type="text"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="You wanna say something specific? (optional)"
                        aria-label="Anything specific you would like to share"
                        className="w-full bg-transparent border-b border-[#1E261D]/20 focus:border-[#789575] focus:outline-none py-2 text-sm sm:text-base text-[#1E261D] placeholder:text-[#3F4A3D]/55 transition-colors"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Persistent Button + Direct Links (exact same size & position in all states) */}
            <div className="space-y-4 pt-1">
              <div className="flex flex-wrap items-center gap-4">
                <BookACallLottieButton
                  type="submit"
                  theme="sage"
                  channel={channel}
                  submittingLabel={
                    channel === 'whatsapp'
                      ? 'Opening WhatsApp...'
                      : 'Sending Email...'
                  }
                  status={
                    submitted
                      ? 'confirmed'
                      : isClickingCall
                        ? 'submitting'
                        : 'idle'
                  }
                  onClickAnimComplete={() => {
                    if (countdown === null) setSubmitted(true);
                  }}
                  onReset={handleReset}
                />

                {countdown !== null && countdown > 0 && (
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#243023] px-3.5 py-1.5 text-xs font-semibold text-[#E5E8CE] tabular-nums shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-[#86EFAC] animate-pulse" />
                    {channel === 'whatsapp'
                      ? `Redirecting in ${countdown}s...`
                      : `Sending in ${countdown}s...`}
                  </span>
                )}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-6 text-xs font-medium text-[#1E261D]/85">
                <a
                  href={`https://wa.me/${OWNER_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b border-[#1E261D]/25 pb-0.5 hover:text-[#789575] hover:border-[#789575] transition-colors"
                >
                  WhatsApp: +91 79041 87345
                </a>
                <a
                  href={`mailto:${OWNER_EMAIL}?subject=Elldo%20Tech%20Enquiry`}
                  className="border-b border-[#1E261D]/25 pb-0.5 hover:text-[#789575] hover:border-[#789575] transition-colors"
                >
                  {OWNER_EMAIL}
                </a>
              </div>
            </div>
          </form>

          {/* RIGHT: Larger Seamless WebGL2 Keycap Orb */}
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: contactRevealOpacity,
                    y: contactRevealY,
                    scale: contactOrbScale,
                    WebkitMaskImage:
                      'radial-gradient(ellipse 58% 54% at 50% 50%, black 42%, transparent 94%)',
                    maskImage:
                      'radial-gradient(ellipse 58% 54% at 50% 50%, black 42%, transparent 94%)',
                  }
            }
            className="hidden lg:flex lg:col-span-6 flex-col items-center justify-center"
          >
            <KeycapOrb
              keys={CONTACT_ORB_KEYCAPS}
              rings={10}
              scale={0.7}
              height="500px"
              background="#E5E8CE"
              glow="#789575"
              speed={countdown !== null ? -22 : -0.65}
              palette={{
                ink: { cap: '#243023', legend: '#E5E8CE' },
                ash: { cap: '#D6DAB8', legend: '#243023' },
                cobalt: { cap: '#789575', legend: '#E5E8CE' },
                lime: { cap: '#93AF90', legend: '#1E261D' },
                glass: { cap: '#C9D6B8', legend: '#4F6B4D' },
              }}
              onKeyPress={(key) => {
                if (key.hotkey === 'w') {
                  setChannel('whatsapp');
                  setSubmitError(null);
                } else if (key.hotkey === 'e' || key.icon === 'at') {
                  setChannel('email');
                  setSubmitError(null);
                }
              }}
            />
          </motion.div>
        </div>
        ) : (
          <AnimatePresence mode="wait">
            {submitted ? (
              <motion.div
                key="submitted"
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 20, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, y: -12, scale: 0.98 }
                }
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="py-6 space-y-6 max-w-2xl"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#064E3B] border border-[#10B981]/35 text-[#D9FF43] flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>

                <div className="space-y-3">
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
                    Our team received your request for{' '}
                    <span className="text-white font-medium">
                      {selectedNeed}
                    </span>{' '}
                    and will reply shortly with tailored call slots.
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
              </motion.div>
            ) : (
              <motion.form
                key="form"
                onSubmit={handleSubmit}
                initial={false}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, y: -14, scale: 0.98 }
                }
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-8 max-w-3xl"
              >
                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-[#10B981]">
                    Book a Demo
                  </p>
                  <h2 className="font-hero-display text-3xl sm:text-5xl font-bold tracking-tight leading-[1.08] text-[#F8FAFC]">
                    Let&apos;s give your campus
                    <span className="block font-serif-editorial italic font-normal text-[#D9FF43] text-[1.08em] mt-0.5">
                      its calm desk
                    </span>
                  </h2>
                </div>

                <div className="font-hero-display text-xl sm:text-[28px] font-semibold leading-[1.8] text-[#F8FAFC]/95">
                  <span>Hi Elldo Tech, I&apos;m </span>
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
                    placeholder="your school"
                    aria-label="Your school"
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
                  <br className="hidden sm:inline" />
                  <span> Reach me via </span>
                  <span
                    role="group"
                    aria-label="Preferred contact channel"
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 p-0.5 align-middle mx-1 text-xs font-sans font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setChannel('whatsapp');
                        setContactInfo('');
                        setSubmitError(null);
                      }}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        channel === 'whatsapp'
                          ? 'bg-[#D9FF43] text-[#09090B]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChannel('email');
                        setContactInfo('');
                        setSubmitError(null);
                      }}
                      className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                        channel === 'email'
                          ? 'bg-[#D9FF43] text-[#09090B]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      Email
                    </button>
                  </span>
                  <span> at </span>
                  <input
                    id="school-contact-info"
                    name="contactInfo"
                    type={channel === 'email' ? 'email' : 'tel'}
                    required
                    value={contactInfo}
                    onChange={(e) => setContactInfo(e.target.value)}
                    placeholder={
                      channel === 'email'
                        ? 'your email address'
                        : 'your WhatsApp number'
                    }
                    aria-label={
                      channel === 'email'
                        ? 'Your email address'
                        : 'Your WhatsApp mobile number'
                    }
                    className="inline-block w-52 sm:w-64 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/65 transition-colors"
                  />
                  <span>.</span>
                </div>

                {submitError && (
                  <p className="text-xs sm:text-sm font-medium text-red-400">
                    {submitError}
                  </p>
                )}

                <div className="space-y-4 pt-1">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#F8FAFC] hover:bg-[#D9FF43] text-[#09090B] shadow-lg transition-colors cursor-pointer"
                  >
                    <span>Request Demo</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-xs text-white/55">
                    We&apos;ll reply with ideas, a rollout plan, and live
                    walkthrough times.
                  </p>

                  <div className="pt-1 flex flex-wrap items-center gap-6 text-xs font-medium text-white/80">
                    <a
                      href={`https://wa.me/${OWNER_WHATSAPP_NUMBER}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                    >
                      WhatsApp: +91 79041 87345
                    </a>
                    <a
                      href={`mailto:${OWNER_EMAIL}?subject=Elldo%20School%20ERP%20Demo`}
                      className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                    >
                      {OWNER_EMAIL}
                    </a>
                    <a
                      href="#erp-preview"
                      className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                    >
                      Explore Live Workspace
                    </a>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        )}
      </motion.div>
      </div>
    </section>
  );
};
