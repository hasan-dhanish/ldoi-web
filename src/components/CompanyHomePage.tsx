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
  Lightbulb,
  SendHorizontal,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { ShaderBackground } from './ui/saddu';
import { CurvedProjectCarousel } from './CurvedProjectCarousel';
import { FinalCtaSection, type EnquiryPrefill } from './FinalCtaSection';

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
  onOpenPos?: () => void;
  onOpenBiometric?: () => void;
  onOpenAbout?: () => void;
}

interface ShowcaseSlide {
  id: 'school-erp' | 'pos';
  label: string;
  bigTitle: string;
  bgSrc: string;
  bgAlt: string;
  cutoutSrc: string;
  cutoutAlt: string;
}

const SHOWCASE_SLIDES: ShowcaseSlide[] = [
  {
    id: 'school-erp',
    label: 'School ERP',
    bigTitle: 'SCHOOL ERP',
    bgSrc: 'images/products/erp-bg.webp',
    bgAlt: 'Modern School ERP office and campus backdrop',
    cutoutSrc: 'images/products/erp-cutout.webp',
    cutoutAlt: 'Elldo School ERP Dashboard on Laptop and Tablet',
  },
  {
    id: 'pos',
    label: 'POS System',
    bigTitle: 'POS SYSTEM',
    bgSrc: 'images/products/pos-bg.webp',
    bgAlt: 'Modern restaurant and café counter backdrop',
    cutoutSrc: 'images/products/pos-cutout.webp',
    cutoutAlt: 'Elldo Restaurant Billing POS Terminal and Kitchen Tablet',
  },
];

export const CompanyHomePage: React.FC<CompanyHomePageProps> = ({
  onOpenSchoolErp,
  onOpenPos,
  onOpenAbout,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [enquiryInput, setEnquiryInput] = useState('');
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(
    null
  );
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

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = enquiryInput.trim();
    if (!trimmed) return;

    setEnquiryPrefill({ text: trimmed, nonce: Date.now() });
    setEnquiryInput('');

    const contactEl = document.getElementById('final-cta');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => {
        const nameInput = document.getElementById('contact-name');
        nameInput?.focus({ preventScroll: true });
      }, 550);
    }
  };

  return (
    <>
      <section
        id="top"
        ref={heroRef}
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#F6F2EA] flex items-center justify-center px-5 sm:px-8 pt-28 pb-16"
      >
        {/* Slow Drifting Orbs Behind Static Fluted Glass */}
        <motion.div
          style={{ y: bgParallaxY }}
          className="pointer-events-none absolute inset-0 opacity-[0.28]"
        >
          <ShaderBackground className="w-full h-full" />
        </motion.div>

        {/* CENTERED HERO COPY, ARTISTIC ENQUIRY BAR & CTAs */}
        <motion.div
          style={{ y: heroCopyY, opacity: heroCopyOpacity }}
          className="relative z-10 max-w-3xl w-full mx-auto text-center flex flex-col items-center"
        >
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={
              heroRevealed || prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 22 }
            }
            transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="font-hero-display text-4xl sm:text-6xl lg:text-[66px] font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]"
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
            className="max-w-xl mx-auto mt-5 text-base sm:text-[18px] text-[#3F3A34] leading-relaxed"
          >
            Purpose-built software and hardware solutions designed to make
            everyday business operations effortless.
          </motion.p>

          {/* Artistic Enquiry Chat Bar */}
          <motion.form
            onSubmit={handleEnquirySubmit}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={
              heroRevealed || prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 20 }
            }
            transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md sm:max-w-[610px] mt-8 relative group"
          >
            {/* Subtle warm-orange ambient halo behind the bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-1 rounded-[32px] bg-gradient-to-r from-[#F26422]/20 via-[#EFE9DD]/40 to-[#F26422]/20 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500"
            />

            <div className="relative flex items-center gap-2 sm:gap-3 rounded-[28px] bg-[#FAF7F2]/88 backdrop-blur-xl border border-[#181716]/12 group-focus-within:border-[#F26422]/60 shadow-[0_18px_46px_-14px_rgba(24,23,22,0.14)] group-focus-within:shadow-[0_22px_54px_-12px_rgba(242,100,34,0.2)] p-2 pl-3.5 sm:pl-4 transition-all duration-300">
              <span
                aria-hidden="true"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F26422]/12 text-[#F26422] shrink-0"
              >
                <Sparkles className="w-4 h-4" />
              </span>

              <input
                type="text"
                value={enquiryInput}
                onChange={(e) => setEnquiryInput(e.target.value)}
                placeholder="Tell us what you want to build or automate..."
                aria-label="Describe what you want to build or raise an enquiry"
                className="flex-1 min-w-0 bg-transparent py-2.5 text-sm sm:text-[15px] text-[#181716] placeholder:text-[#3F3A34]/60 placeholder:font-serif-editorial placeholder:italic placeholder:text-base sm:placeholder:text-[17px] focus:outline-none"
              />

              <button
                type="submit"
                disabled={!enquiryInput.trim()}
                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 shrink-0 ${
                  enquiryInput.trim()
                    ? 'bg-[#F26422] text-white hover:bg-[#181716] cursor-pointer shadow-sm'
                    : 'bg-[#181716]/8 text-[#181716]/40 cursor-not-allowed'
                }`}
              >
                <span>Send</span>
                <SendHorizontal className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.form>

          {/* Centered Primary & Secondary CTA Buttons */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={
              heroRevealed || prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 18 }
            }
            transition={{ duration: 0.65, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3.5"
          >
            {onOpenSchoolErp && (
              <button
                type="button"
                onClick={onOpenSchoolErp}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] active:bg-[#F26422] active:shadow-[0_0_28px_6px_rgba(242,100,34,0.48)] active:scale-[0.98] transition-all duration-200 cursor-pointer group shadow-sm"
              >
                <span>Explore School ERP</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            )}
            {onOpenAbout && (
              <button
                type="button"
                onClick={onOpenAbout}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#EFE9DD]/85 backdrop-blur-md border border-[#181716]/15 text-[#181716] text-sm font-semibold hover:border-[#F26422] hover:text-[#F26422] active:bg-[#F26422]/15 active:border-[#F26422] active:text-[#F26422] active:shadow-[0_0_26px_5px_rgba(242,100,34,0.38)] active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <span>About Us</span>
              </button>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* OUR PRODUCTS SECTION — SINGLE FULLSCREEN AUTO-ADVANCING CAROUSEL */}
      <section
        id="products"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative w-full h-[100svh] overflow-hidden border-t border-[#181716]/10 bg-[#EDE5D6] scroll-mt-0"
      >
        {/* LAYER 1: Real-life Background (fade-in / fade-out) */}
        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={`bg-${currentSlide.id}`}
            src={currentSlide.bgSrc}
            alt={currentSlide.bgAlt}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeInOut' }}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 -top-[6%] z-0 w-full h-[106%] object-cover object-center select-none"
            draggable={false}
          />
        </AnimatePresence>

        {/* LAYER 2: Giant Product Title (animates in on scroll from Hero + slides between products) */}
        <motion.div
          aria-hidden="true"
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 56, scale: 0.96 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-[9%] sm:top-[8%] z-10 w-full overflow-hidden px-2 flex justify-center select-none"
        >
          <AnimatePresence initial={false} custom={direction} mode="wait">
            <motion.h2
              key={`title-${currentSlide.id}`}
              custom={direction}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, x: direction * 64 }
              }
              animate={{ opacity: 1, x: 0 }}
              exit={
                prefersReducedMotion
                  ? undefined
                  : { opacity: 0, x: -direction * 64 }
              }
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full text-center font-poster-block uppercase text-[20.5vw] leading-[0.82] tracking-[0.02em] text-[#F26422] whitespace-nowrap"
            >
              {currentSlide.bigTitle}
            </motion.h2>
          </AnimatePresence>
        </motion.div>

        {/* LAYER 3: Aligned Transparent Cutout (fade-in / fade-out, locked 1:1) */}
        <AnimatePresence initial={false} mode="sync">
          <motion.img
            key={`cutout-${currentSlide.id}`}
            src={currentSlide.cutoutSrc}
            alt={currentSlide.cutoutAlt}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
            transition={{ duration: 0.55, ease: 'easeInOut' }}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 -top-[6%] z-20 w-full h-[106%] object-cover object-center pointer-events-none select-none"
            draggable={false}
          />
        </AnimatePresence>

        {/* CTA Button (animates in with stagger on scroll from Hero) */}
        <motion.div
          initial={
            prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.95 }
          }
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="absolute right-[14%] sm:right-[15%] top-[calc(5%_+_15.8vw)] sm:top-[calc(6%_+_15.8vw)] z-30"
        >
          <button
            type="button"
            onClick={() =>
              currentSlide.id === 'school-erp'
                ? onOpenSchoolErp?.()
                : onOpenPos?.()
            }
            className="inline-flex items-center justify-between gap-4 min-w-[230px] sm:min-w-[300px] px-6 py-3.5 rounded-2xl border border-white bg-[#181716] text-[#F6F2EA] text-xs sm:text-sm font-semibold shadow-[0_14px_32px_-8px_rgba(24,23,22,0.45)] hover:bg-[#F26422] hover:text-white transition-colors cursor-pointer group"
          >
            <span>Read more</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
          </button>
        </motion.div>

        {/* Left & Right Carousel Navigation Buttons */}
        <button
          type="button"
          aria-label="Previous product"
          onClick={() => goToSlide(activeIdx - 1)}
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full glass-nav-top flex items-center justify-center text-white hover:bg-[#F26422] hover:border-[#F26422] transition-colors cursor-pointer shadow-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          aria-label="Next product"
          onClick={() => goToSlide(activeIdx + 1)}
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full glass-nav-top flex items-center justify-center text-white hover:bg-[#F26422] hover:border-[#F26422] transition-colors cursor-pointer shadow-lg"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Bottom Pagination Dots */}
        <div
          role="tablist"
          aria-label="Products pagination"
          className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full glass-nav-top shadow-lg"
        >
          {SHOWCASE_SLIDES.map((slide, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${slide.label}`}
                onClick={() => goToSlide(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive
                    ? 'w-7 bg-[#F26422]'
                    : 'w-2.5 bg-white/60 hover:bg-white'
                }`}
              />
            );
          })}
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
      <FinalCtaSection variant="company" prefillEnquiry={enquiryPrefill} />
    </>
  );
};
