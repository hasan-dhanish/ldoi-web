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
  SendHorizontal,
  Sparkles,
} from 'lucide-react';
import { ShaderBackground } from './ui/saddu';
import { HeroFloatingModels } from './ui/HeroFloatingModels';
import { FinalCtaSection, type EnquiryPrefill } from './FinalCtaSection';

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
  onOpenPos?: () => void;
  onOpenBiometric?: () => void;
  onOpenAbout?: () => void;
}

interface FeaturedProduct {
  id: 'pos' | 'school-erp' | 'biometric';
  indexLabel: string;
  tabLabel: string;
  title: string;
  status: string;
  isLive?: boolean;
  description: string;
  highlights: string[];
  imageSrc: string;
  imageAlt: string;
}

const FEATURED_PRODUCTS: FeaturedProduct[] = [
  {
    id: 'pos',
    indexLabel: '01',
    tabLabel: 'POS System',
    title: 'LDOI POS & Billing',
    status: 'Coming Soon',
    description:
      'High-speed restaurant, café, and counter billing with 0.4s table-to-kitchen sync, live inventory tracking, and seamless cashless checkout.',
    highlights: ['0.4s Kitchen Sync', 'Floor & Table Map', 'Cashless Checkout'],
    imageSrc: 'images/products/pos-product.jpg',
    imageAlt: 'LDOI Countertop POS Terminal',
  },
  {
    id: 'school-erp',
    indexLabel: '02',
    tabLabel: 'School ERP',
    title: 'LDOI School ERP',
    status: 'Flagship · Live',
    isLive: true,
    description:
      'A unified campus operating system connecting Admin, Teacher, Parent, and Student portals with attendance, fee ledgers, timetables, and RFID sync.',
    highlights: ['4 Role Portals', 'Attendance & RFID', 'Fee Ledger'],
    imageSrc: 'images/products/erp-product.jpg',
    imageAlt: 'LDOI School ERP Dashboard on Laptop and Tablet',
  },
  {
    id: 'biometric',
    indexLabel: '03',
    tabLabel: 'Biometric System',
    title: 'LDOI Biometric & RFID',
    status: 'Coming Soon',
    description:
      'Matte-black anodized RFID and biometric attendance terminals engineered for gates and walls—syncing every tap and scan straight to your ERP.',
    highlights: ['< 0.3s Verify', 'ERP Native Sync', 'Smart Gate Relays'],
    imageSrc: 'images/products/biometric-product.jpg',
    imageAlt: 'LDOI Biometric and RFID Access Control Terminal',
  },
];

export const CompanyHomePage: React.FC<CompanyHomePageProps> = ({
  onOpenSchoolErp,
  onOpenPos,
  onOpenBiometric,
  onOpenAbout,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLElement>(null);
  const [enquiryInput, setEnquiryInput] = useState('');
  const [enquiryPrefill, setEnquiryPrefill] = useState<EnquiryPrefill | null>(
    null
  );
  const [activeProductIdx, setActiveProductIdx] = useState(0);
  const [productPaused, setProductPaused] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion || productPaused) return;
    const timer = window.setInterval(() => {
      setActiveProductIdx((prev) => (prev + 1) % FEATURED_PRODUCTS.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, productPaused]);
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

        {/* Floating 3D Hardware (Left) & Software (Right) Models */}
        <HeroFloatingModels />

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

      {/* OUR PRODUCTS SECTION — FULL-SECTION LOOPING SHOWCASE */}
      <section
        id="products"
        onMouseEnter={() => setProductPaused(true)}
        onMouseLeave={() => setProductPaused(false)}
        className="relative w-full min-h-[100svh] bg-[#F6F2EA] border-t border-[#181716]/10 pt-24 pb-10 px-5 sm:px-8 flex flex-col justify-center scroll-mt-0"
      >
        <div className="max-w-6xl w-full mx-auto space-y-6 sm:space-y-8">
          {/* Top Header + Product Switcher Tabs */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                <span className="w-2 h-2 rounded-full bg-[#F26422]" />
                Our Products
              </span>
              <h2 className="font-hero-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.03em] leading-[1.08] text-[#181716]">
                Engineered for{' '}
                <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                  real operations.
                </span>
              </h2>
            </div>

            {/* Loop Controls: Product Pills + Prev/Next */}
            <div className="flex flex-wrap items-center gap-2">
              {FEATURED_PRODUCTS.map((prod, idx) => {
                const isActive = idx === activeProductIdx;
                return (
                  <button
                    key={prod.id}
                    type="button"
                    onClick={() => setActiveProductIdx(idx)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#181716] text-[#F6F2EA] shadow-sm'
                        : 'bg-[#EFE9DD] text-[#3F3A34] hover:text-[#181716] border border-[#181716]/10'
                    }`}
                  >
                    <span className="text-[#F26422] mr-1.5 font-mono">
                      {prod.indexLabel}
                    </span>
                    {prod.tabLabel}
                  </button>
                );
              })}

              <div className="flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  aria-label="Previous product"
                  onClick={() =>
                    setActiveProductIdx(
                      (prev) =>
                        (prev - 1 + FEATURED_PRODUCTS.length) %
                        FEATURED_PRODUCTS.length
                    )
                  }
                  className="w-9 h-9 rounded-full bg-[#EFE9DD] border border-[#181716]/12 flex items-center justify-center text-[#181716] hover:border-[#F26422] hover:text-[#F26422] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  onClick={() =>
                    setActiveProductIdx(
                      (prev) => (prev + 1) % FEATURED_PRODUCTS.length
                    )
                  }
                  className="w-9 h-9 rounded-full bg-[#EFE9DD] border border-[#181716]/12 flex items-center justify-center text-[#181716] hover:border-[#F26422] hover:text-[#F26422] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Full-Section Active Product Stage */}
          <AnimatePresence mode="wait">
            {(() => {
              const current = FEATURED_PRODUCTS[activeProductIdx];
              const handleSeeMore = () => {
                if (current.id === 'school-erp') onOpenSchoolErp?.();
                else if (current.id === 'pos') onOpenPos?.();
                else onOpenBiometric?.();
              };

              return (
                <motion.div
                  key={current.id}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: 16, scale: 0.99 }
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: 0, y: -12, scale: 0.99 }
                  }
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center rounded-3xl bg-[#EFE9DD]/75 border border-[#181716]/12 p-5 sm:p-8 lg:p-9 shadow-[0_24px_60px_-24px_rgba(24,23,22,0.14)]"
                >
                  {/* Realistic Product Image */}
                  <div className="lg:col-span-7">
                    <div className="rounded-2xl overflow-hidden bg-[#EDE6D9] border border-[#181716]/10 aspect-[16/10] max-h-[52vh] w-full shadow-sm">
                      <img
                        src={current.imageSrc}
                        alt={current.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Product Title, Short Description & See More CTA */}
                  <div className="lg:col-span-5 space-y-6">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-bold tracking-[0.16em] text-[#F26422]">
                        {current.indexLabel} / 03
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-[0.12em] ${
                          current.isLive
                            ? 'bg-[#F26422]/15 border border-[#F26422]/30 text-[#F26422]'
                            : 'bg-[#181716]/8 text-[#3F3A34]'
                        }`}
                      >
                        {current.isLive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F26422]" />
                        )}
                        {current.status}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <h3 className="font-hero-display text-3xl sm:text-4xl font-bold tracking-[-0.025em] text-[#181716]">
                        {current.title}
                      </h3>
                      <p className="text-base sm:text-[17px] text-[#3F3A34] leading-relaxed">
                        {current.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {current.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="px-3 py-1.5 rounded-full bg-[#F6F2EA] border border-[#181716]/10 text-xs font-medium text-[#181716]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleSeeMore}
                        className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] active:bg-[#F26422] active:shadow-[0_0_26px_5px_rgba(242,100,34,0.42)] transition-all cursor-pointer group shadow-sm"
                      >
                        <span>See More</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>
        </div>
      </section>

      {/* ABOUT OUR COMPANY SUMMARY SECTION */}
      <section
        id="about"
        className="relative w-full bg-[#F6F2EA] border-t border-[#181716]/10 py-24 sm:py-28 px-5 sm:px-8"
      >
        <div className="max-w-7xl mx-auto space-y-14">
          {/* Header Row: Short Company Intro */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-4"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                <span className="w-2 h-2 rounded-full bg-[#F26422]" />
                About Us
              </span>
              <h2 className="font-hero-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-[-0.03em] leading-[1.08] text-[#181716]">
                One engineering team for{' '}
                <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                  software &amp; physical space.
                </span>
              </h2>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5 space-y-5"
            >
              <p className="text-base sm:text-[17px] text-[#3F3A34] leading-relaxed">
                LDOI builds connected ERP, point-of-sale, and edge hardware
                automation—bridging cloud platforms with the real-world devices
                schools, restaurants, cafés, and businesses rely on every day.
              </p>
              {onOpenAbout && (
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-2xl bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] transition-colors cursor-pointer group"
                >
                  <span>Read More</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              )}
            </motion.div>
          </div>

          {/* Mission & Vision Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="grain-card grain-card-dark rounded-3xl bg-[#181716] text-[#F6F2EA] p-8 sm:p-10 flex flex-col justify-between gap-7"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                  <span className="w-2 h-2 rounded-full bg-[#F26422]" />
                  Our Mission
                </span>
                <h3 className="font-hero-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-white leading-snug">
                  Simplify complexity. Engineer possibilities.
                </h3>
              </div>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                We turn complex challenges into simple, reliable systems through
                purposeful software and engineering.
              </p>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="grain-card rounded-3xl bg-[#EFE9DD] border border-[#181716]/12 p-8 sm:p-10 flex flex-col justify-between gap-7"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#F26422]">
                  <span className="w-2 h-2 rounded-full bg-[#F26422]" />
                  Our Vision
                </span>
                <h3 className="font-hero-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#181716] leading-snug">
                  Connected, intelligent systems for{' '}
                  <span className="font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                    how the world works.
                  </span>
                </h3>
              </div>
              <p className="text-sm sm:text-base text-[#3F3A34] leading-relaxed">
                To build a future powered by connected, intelligent systems that
                redefine how the world works.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CONTACT US SECTION */}
      <FinalCtaSection variant="company" prefillEnquiry={enquiryPrefill} />
    </>
  );
};
