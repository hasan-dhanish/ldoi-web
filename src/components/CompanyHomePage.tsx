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
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  GraduationCap,
  Headphones,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { ShaderBackground } from './ui/saddu';
import { CurvedProjectCarousel } from './CurvedProjectCarousel';
import { FinalCtaSection } from './FinalCtaSection';

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
  onOpenPos?: () => void;
  onOpenBiometric?: () => void;
  onOpenAbout?: () => void;
}

interface ShowcaseSlide {
  id: 'school-erp' | 'pos';
  index: string;
  label: string;
  titlePrefix: string;
  titleAccent: string;
  tagline: string;
  description: string;
  bgSrc: string;
  bgAlt: string;
}

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'school-erp',
    index: '01',
    label: 'School ERP',
    titlePrefix: 'Elldo',
    titleAccent: 'School ERP',
    tagline: '4-Portal Campus OS',
    description:
      'Unified attendance, fee ledger, timetables, and parent-teacher portals engineered for modern schools.',
    bgSrc: 'images/products/erp-bg.webp',
    bgAlt: 'Modern School ERP office and campus backdrop',
  },
  {
    id: 'pos',
    index: '02',
    label: 'POS System',
    titlePrefix: 'Elldo',
    titleAccent: 'POS System',
    tagline: '0.4s Kitchen & Counter Sync',
    description:
      'High-speed billing, live table management, inventory tracking, and cashless checkout built for busy counters.',
    bgSrc: 'images/products/pos-bg.webp',
    bgAlt: 'Modern restaurant and café counter backdrop',
  },
];

export const CompanyHomePage: React.FC<CompanyHomePageProps> = ({
  onOpenSchoolErp,
  onOpenPos,
  onOpenAbout,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const goToSlide = (nextIdx: number) => {
    const normalized =
      (nextIdx + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length;
    if (normalized === activeIdx) return;
    setDirection(nextIdx > activeIdx ? 1 : -1);
    setActiveIdx(normalized);
  };

  useEffect(() => {
    if (prefersReducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, paused]);

  const currentSlide = SHOWCASE_SLIDES[activeIdx];
  const [heroRevealed, setHeroRevealed] = useState<boolean>(() =>
    Boolean((window as unknown as { __ldoiRevealed?: boolean }).__ldoiRevealed)
  );

  useEffect(() => {
    if (heroRevealed || prefersReducedMotion) {
      setHeroRevealed(true);
      return;
    }
    const onRevealed = () => setHeroRevealed(true);
    window.addEventListener('ldoi:site-revealed', onRevealed, { once: true });
    return () => window.removeEventListener('ldoi:site-revealed', onRevealed);
  }, [heroRevealed, prefersReducedMotion]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, 70]
  );
  const heroCopyY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -85]
  );
  const heroCopyOpacity = useTransform(
    scrollYProgress,
    [0, 0.85],
    prefersReducedMotion ? [1, 1] : [1, 0.15]
  );

  return (
    <>
      <section
        id="top"
        ref={heroRef}
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#F6F2EA] flex items-center justify-center px-4 sm:px-8 pt-24 pb-10 sm:pt-28 sm:pb-12"
      >
        {/* Slow Drifting Orbs Behind Static Fluted Glass */}
        <motion.div
          style={{ y: bgParallaxY }}
          className="pointer-events-none absolute inset-0 opacity-[0.28]"
        >
          <ShaderBackground className="w-full h-full" />
        </motion.div>

        {/* MAIN SPLIT HERO: LEFT COPY & ENQUIRY | RIGHT HARDWARE/SOFTWARE SHOWCASE */}
        <div className="relative z-10 max-w-7xl w-full mx-auto my-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT COLUMN: Hero Copy, Enquiry Bar & CTAs */}
          <motion.div
            style={{ y: heroCopyY, opacity: heroCopyOpacity }}
            className="lg:col-span-5 text-left flex flex-col items-start"
          >
            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 22 }
              }
              transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="font-hero-display text-[34px] sm:text-5xl xl:text-[58px] font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]"
            >
              <span className="block">We engineer what moves</span>
              <span className="block font-serif-editorial italic font-normal text-[#F26422] tracking-normal text-[1.12em] mt-0.5">
                business forward.
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.65, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-lg mt-5 text-base sm:text-[17px] text-[#3F3A34] leading-relaxed"
            >
              Purpose-built software and hardware solutions designed to make
              everyday business operations effortless.
            </motion.p>

            {/* Primary & Secondary CTA Buttons */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 18 }
              }
              transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 flex flex-wrap items-center gap-3.5"
            >
              {onOpenSchoolErp && (
                <button
                  type="button"
                  onClick={onOpenSchoolErp}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] active:bg-[#F26422] active:shadow-[0_0_28px_6px_rgba(242,100,34,0.48)] active:scale-[0.98] transition-all duration-200 cursor-pointer group shadow-sm"
                >
                  <span>Explore School ERP</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              )}
              {onOpenAbout && (
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#EFE9DD]/85 backdrop-blur-md border border-[#181716]/15 text-[#181716] text-sm font-semibold hover:border-[#F26422] hover:text-[#F26422] active:bg-[#F26422]/15 active:border-[#F26422] active:text-[#F26422] active:shadow-[0_0_26px_5px_rgba(242,100,34,0.38)] active:scale-[0.98] transition-all duration-200 cursor-pointer"
                >
                  <span>About Us</span>
                </button>
              )}
            </motion.div>

            {/* LEFT-ALIGNED TRUST STRIP UNDER CTA BUTTONS */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 14 }
              }
              transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-lg mt-8 pt-6 border-t border-[#181716]/10 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FAF7F2] border border-[#181716]/10 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-[#F26422]" />
                </span>
                <div className="leading-snug">
                  <span className="block text-[11px] text-[#3F3A34]">Trusted by</span>
                  <span className="block text-xs font-semibold text-[#181716]">
                    100+ Schools &amp; Businesses
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FAF7F2] border border-[#181716]/10 flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4 text-[#F26422]" />
                </span>
                <div className="leading-snug">
                  <span className="block text-[11px] text-[#3F3A34]">Built for</span>
                  <span className="block text-xs font-semibold text-[#181716]">
                    Scale &amp; Performance
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FAF7F2] border border-[#181716]/10 flex items-center justify-center shrink-0">
                  <Cpu className="w-4 h-4 text-[#F26422]" />
                </span>
                <div className="leading-snug">
                  <span className="block text-[11px] text-[#3F3A34]">Seamless</span>
                  <span className="block text-xs font-semibold text-[#181716]">
                    Hardware Integrations
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-[#FAF7F2] border border-[#181716]/10 flex items-center justify-center shrink-0">
                  <Headphones className="w-4 h-4 text-[#F26422]" />
                </span>
                <div className="leading-snug">
                  <span className="block text-[11px] text-[#3F3A34]">Dedicated</span>
                  <span className="block text-xs font-semibold text-[#181716]">
                    Support Team
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {/* RIGHT COLUMN: Enlarged Hardware + Software Showcase Visual Shifted Right */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={
              heroRevealed || prefersReducedMotion
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 relative flex items-center justify-end pt-4 sm:pt-8 lg:pt-2 lg:translate-x-8 xl:translate-x-14"
          >
            {/* Studio Stage Backdrop: Soft Peach Arch & Hairline Arc (no table surfaces) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-visible"
            >
              {/* Faint Architectural Hairline Arc */}
              <div className="absolute right-[10%] -top-[6%] w-[68%] aspect-square rounded-full border border-[#181716]/[0.06]" />

              {/* Soft Borderless Peach/Terracotta Studio Arch Behind Laptop */}
              <div className="absolute right-[10%] top-[2%] w-[56%] aspect-square rounded-full bg-gradient-to-br from-[#F7C39F]/75 via-[#F6DEC9]/45 to-transparent" />

              {/* Warm Ambient Studio Key-Light */}
              <div className="absolute right-[2%] -top-[6%] w-[70%] h-[70%] rounded-full bg-[radial-gradient(circle_at_center,rgba(242,100,34,0.16)_0%,transparent_65%)] blur-2xl" />
            </div>

            {/* Grounded Contact Shadow Directly Under Devices */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[1%] left-1/2 -translate-x-[45%] z-[5] w-[92%] flex flex-col items-center"
            >
              <div className="w-[82%] h-5 rounded-full bg-[#181716]/28 blur-md" />
              <div className="w-full h-11 -mt-3 rounded-full bg-[#181716]/16 blur-2xl" />
            </div>

            {/* Floating Callout 1: School ERP (connects to Laptop top bezel) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.55, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:flex absolute left-[20%] lg:left-[22%] -top-4 lg:-top-3 z-20 items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FAF7F2]/95 backdrop-blur-md border border-[#181716]/10 shadow-[0_14px_30px_-10px_rgba(24,23,22,0.16)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#181716] text-[#F6F2EA] flex items-center justify-center shrink-0">
                <GraduationCap className="w-4 h-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-[#181716]">
                  School ERP
                </span>
                <span className="block text-[10px] text-[#3F3A34]">
                  Manage. Educate. Grow.
                </span>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 48 64"
                className="pointer-events-none absolute left-[64%] -bottom-[58px] w-12 h-16 overflow-visible"
              >
                <path
                  d="M 4 0 L 40 56"
                  fill="none"
                  stroke="#F26422"
                  strokeOpacity="0.78"
                  strokeWidth="1.4"
                />
                <circle cx="40" cy="56" r="3.2" fill="#F26422" />
              </svg>
            </motion.div>

            {/* Floating Callout 2: POS Systems (connects to POS terminal top bezel) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.55, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:flex absolute left-0 lg:-left-4 top-[25%] z-20 items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FAF7F2]/95 backdrop-blur-md border border-[#181716]/10 shadow-[0_14px_30px_-10px_rgba(24,23,22,0.16)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#F26422]/12 text-[#F26422] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-[#181716]">
                  POS Systems
                </span>
                <span className="block text-[10px] text-[#3F3A34]">
                  Sell. Serve. Scale.
                </span>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 44 52"
                className="pointer-events-none absolute left-[52%] -bottom-[46px] w-11 h-[52px] overflow-visible"
              >
                <path
                  d="M 6 0 L 34 44"
                  fill="none"
                  stroke="#F26422"
                  strokeOpacity="0.78"
                  strokeWidth="1.4"
                />
                <circle cx="34" cy="44" r="3.2" fill="#F26422" />
              </svg>
            </motion.div>

            {/* Floating Callout 3: Hardware Integrations (connects to Antenna / IoT Hub) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 12 }
              }
              transition={{ duration: 0.55, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
              className="hidden sm:flex absolute right-0 lg:right-2 top-[23%] z-20 items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-[#FAF7F2]/95 backdrop-blur-md border border-[#181716]/10 shadow-[0_14px_30px_-10px_rgba(24,23,22,0.16)]"
            >
              <span className="w-8 h-8 rounded-xl bg-[#181716]/8 text-[#181716] flex items-center justify-center shrink-0">
                <Cpu className="w-4 h-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-xs font-bold text-[#181716]">
                  Hardware Integrations
                </span>
                <span className="block text-[10px] text-[#3F3A34]">
                  Connect. Control. Automate.
                </span>
              </div>
              <svg
                aria-hidden="true"
                viewBox="0 0 64 88"
                className="pointer-events-none absolute left-[22%] -bottom-[82px] w-16 h-[88px] overflow-visible"
              >
                <path
                  d="M 52 0 Q 52 58 6 80"
                  fill="none"
                  stroke="#F26422"
                  strokeOpacity="0.78"
                  strokeWidth="1.4"
                />
                <circle cx="6" cy="80" r="3.2" fill="#F26422" />
              </svg>
            </motion.div>

            <img
              src="images/hero-showcase.png"
              alt="Elldo Tech School ERP dashboard, POS billing terminal, and connected edge hardware"
              className="relative z-10 w-full lg:w-[112%] lg:max-w-none h-auto object-contain drop-shadow-[0_32px_56px_rgba(24,23,22,0.22)] select-none"
              draggable={false}
            />

            {/* Mobile-Only Compact Callout Badges (replaces floating desktop callouts on <640px) */}
            <div className="flex sm:hidden flex-wrap justify-center gap-2 mt-4 w-full relative z-20">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF7F2]/95 border border-[#181716]/10 text-[11px] font-semibold text-[#181716] shadow-sm">
                <GraduationCap className="w-3.5 h-3.5 text-[#F26422]" />
                <span>School ERP</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF7F2]/95 border border-[#181716]/10 text-[11px] font-semibold text-[#181716] shadow-sm">
                <CreditCard className="w-3.5 h-3.5 text-[#F26422]" />
                <span>POS Systems</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF7F2]/95 border border-[#181716]/10 text-[11px] font-semibold text-[#181716] shadow-sm">
                <Cpu className="w-3.5 h-3.5 text-[#F26422]" />
                <span>Hardware Integrations</span>
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* OUR PRODUCTS SECTION — FULL-BLEED EDITORIAL SHOWCASE (BOTTOM-RIGHT FOCUS) */}
      <section
        id="products"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative w-full h-[100svh] min-h-[580px] overflow-hidden border-t border-[#181716]/10 bg-[#181716] scroll-mt-0"
      >
        {/* LAYER 1: Full-Bleed Product Photography (crossfade) */}
        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={`bg-${currentSlide.id}`}
            src={currentSlide.bgSrc}
            alt={currentSlide.bgAlt}
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 z-0 w-full h-full object-cover object-center select-none"
            draggable={false}
          />
        </AnimatePresence>

        {/* Directional Scrims for Crisp Bottom-Right & Bottom-Left Legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#181716]/88 via-[#181716]/25 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tl from-[#181716]/75 via-transparent to-transparent"
        />

        {/* BOTTOM BAR: LEFT PRODUCT SWITCHER | RIGHT EDITORIAL TITLE & READ MORE */}
        <div className="relative z-30 h-full max-w-7xl mx-auto px-4 sm:px-8 pb-6 sm:pb-11 flex flex-col-reverse sm:flex-row sm:items-end justify-between gap-5 sm:gap-6">
          {/* Bottom-Left: Minimal Product Index Switcher + Prev/Next */}
          <div className="flex items-center justify-between sm:justify-start gap-2.5 w-full sm:w-auto">
            <div
              role="tablist"
              aria-label="Products pagination"
              className="inline-flex items-center gap-1 p-1 sm:p-1.5 rounded-full bg-[#181716]/65 backdrop-blur-xl border border-white/15 shadow-lg"
            >
              {SHOWCASE_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => goToSlide(idx)}
                    className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'bg-[#F26422] text-white shadow-sm'
                        : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span className="text-[10px] opacity-80">{slide.index}</span>
                    <span>{slide.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous product"
                onClick={() => goToSlide(activeIdx - 1)}
                className="w-9 h-9 rounded-full bg-[#181716]/65 backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/85 hover:bg-[#F26422] hover:border-[#F26422] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next product"
                onClick={() => goToSlide(activeIdx + 1)}
                className="w-9 h-9 rounded-full bg-[#181716]/65 backdrop-blur-xl border border-white/15 flex items-center justify-center text-white/85 hover:bg-[#F26422] hover:border-[#F26422] hover:text-white transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom-Right: Editorial Title, Short Summary & Read More CTA */}
          <div className="sm:max-w-md md:max-w-lg text-left sm:text-right flex flex-col items-start sm:items-end gap-3">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={`copy-${currentSlide.id}`}
                custom={direction}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: 14 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : { opacity: 0, y: -10 }
                }
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-start sm:items-end gap-2.5"
              >
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F6F2EA]/85">
                  {currentSlide.id === 'school-erp' ? (
                    <GraduationCap className="w-4 h-4 text-[#F26422]" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-[#F26422]" />
                  )}
                  <span>{currentSlide.tagline}</span>
                </div>

                <h2 className="font-hero-display text-3xl sm:text-5xl lg:text-[54px] font-bold tracking-[-0.03em] leading-[1.03] text-[#F6F2EA]">
                  {currentSlide.titlePrefix}{' '}
                  <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                    {currentSlide.titleAccent}
                  </span>
                </h2>

                <p className="text-xs sm:text-sm text-[#F6F2EA]/80 leading-relaxed max-w-sm">
                  {currentSlide.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              onClick={() =>
                currentSlide.id === 'school-erp'
                  ? onOpenSchoolErp?.()
                  : onOpenPos?.()
              }
              className="mt-1 inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#F26422] text-white text-xs sm:text-sm font-semibold shadow-[0_14px_32px_-8px_rgba(242,100,34,0.5)] hover:bg-[#F6F2EA] hover:text-[#181716] transition-colors cursor-pointer group"
            >
              <span>Read more</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ABOUT OUR COMPANY SUMMARY SECTION (OUR THEME + REVOLVING GLOWCARDS + MISSION/VISION) */}
      <section
        id="about"
        className="relative w-full bg-[#F6F2EA] text-[#181716] border-t border-[#181716]/10 py-14 sm:py-16 lg:min-h-[100svh] lg:flex lg:items-center px-5 sm:px-8 overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 82% 30%, rgba(242, 100, 34, 0.12) 0%, rgba(246, 242, 234, 0) 70%)',
        }}
      >
        <div className="relative z-10 max-w-7xl w-full mx-auto space-y-10">
          {/* Top Row: Left Editorial Intro | Right Circular Revolving Project GlowCards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-5"
            >
              <h2 className="font-hero-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]">
                About Us
              </h2>

              <h3 className="font-hero-display text-xl sm:text-2xl lg:text-[28px] font-semibold tracking-[-0.02em] leading-[1.18] text-[#181716]">
                Building a smarter, more{' '}
                <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                  connected
                </span>{' '}
                future.
              </h3>

              <p className="text-sm sm:text-base text-[#3F3A34] leading-relaxed max-w-xl">
                Elldo Tech builds connected ERP, point-of-sale, and edge
                hardware automation—bridging cloud platforms with the real-world
                devices schools, restaurants, cafés, and businesses rely on
                every day.
              </p>

              {onOpenAbout && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] transition-colors cursor-pointer group shadow-sm"
                  >
                    <span>Read More About Us</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  </button>
                </div>
              )}
            </motion.div>

            {/* Right: 3D Curved Cylindrical Revolving Project Cards */}
            <div className="lg:col-span-6 flex items-center justify-center py-8 sm:py-6">
              <CurvedProjectCarousel
                projects={[
                  {
                    title: 'School ERP',
                    sub: '4-Portal Campus OS',
                    stat: '96% Attd.',
                    icon: GraduationCap,
                  },
                  {
                    title: 'POS & Billing',
                    sub: '0.4s Kitchen Sync',
                    stat: 'T1–T8 Live',
                    icon: CreditCard,
                  },
                  {
                    title: 'Biometric RFID',
                    sub: 'Smart Gate Access',
                    stat: '< 0.3s Tap',
                    icon: Cpu,
                  },
                  {
                    title: 'Smart Relays',
                    sub: 'ESP32 Bell Control',
                    stat: '38/38 Rooms',
                    icon: Zap,
                  },
                  {
                    title: 'Fee Ledger',
                    sub: 'UPI & Receipts',
                    stat: '₹43K Today',
                    icon: Sparkles,
                  },
                  {
                    title: 'Custom IoT',
                    sub: 'Cloud & Hardware',
                    stat: '24/7 Edge',
                    icon: Target,
                  },
                ]}
              />
            </div>
          </div>

          {/* Bottom Row: Symmetrical Mission & Vision Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl bg-[#FAF7F2] border border-[#181716]/10 p-6 sm:p-7 flex items-start gap-4 shadow-[0_14px_34px_-18px_rgba(24,23,22,0.12)]"
            >
              <span className="w-12 h-12 rounded-full bg-[#F26422]/12 border border-[#F26422]/25 flex items-center justify-center shrink-0 text-[#F26422]">
                <Target className="w-5 h-5" />
              </span>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                  Our Mission
                </span>
                <h3 className="font-hero-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#181716]">
                  Simplify complexity.{' '}
                  <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                    Engineer possibilities.
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-[#3F3A34] leading-relaxed">
                  We turn complex operational challenges into simple, reliable
                  systems through purposeful software and hardware engineering.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-3xl bg-[#FAF7F2] border border-[#181716]/10 p-6 sm:p-7 flex items-start gap-4 shadow-[0_14px_34px_-18px_rgba(24,23,22,0.12)]"
            >
              <span className="w-12 h-12 rounded-full bg-[#F26422]/12 border border-[#F26422]/25 flex items-center justify-center shrink-0 text-[#F26422]">
                <Lightbulb className="w-5 h-5" />
              </span>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                  Our Vision
                </span>
                <h3 className="font-hero-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#181716]">
                  Intelligent systems.{' '}
                  <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                    Connected future.
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-[#3F3A34] leading-relaxed">
                  To build a future powered by connected, intelligent systems
                  that quietly elevate everyday operations.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION */}
      <FinalCtaSection variant="company" />
    </>
  );
};
