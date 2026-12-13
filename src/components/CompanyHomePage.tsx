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

const MARQUEE_TEXT =
  'ELLDO TECH • SCHOOL ERP • POS & BILLING • BIOMETRIC • HARDWARE INTEGRATION •';

const ProductsMovingBackdrop: React.FC<{ reducedMotion: boolean | null }> = ({
  reducedMotion,
}) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 overflow-hidden select-none"
  >
    {/* Drifting Soft Sage Radial Orbs */}
    <motion.div
      animate={
        reducedMotion
          ? undefined
          : {
              x: [-30, 45, -15, -30],
              y: [-20, 30, 15, -20],
              scale: [1, 1.08, 0.96, 1],
            }
      }
      transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle_at_center,rgba(120,149,117,0.22)_0%,transparent_70%)] blur-2xl"
    />
    <motion.div
      animate={
        reducedMotion
          ? undefined
          : {
              x: [30, -40, 20, 30],
              y: [25, -25, 10, 25],
              scale: [1, 0.94, 1.06, 1],
            }
      }
      transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -bottom-28 -right-20 w-[480px] h-[480px] rounded-full bg-[radial-gradient(circle_at_center,rgba(229,232,206,0.1)_0%,transparent_70%)] blur-3xl"
    />

    {/* Seamless GPU-Composited Alternating Multi-Row Marquee */}
    <div className="absolute inset-0 flex flex-col justify-between py-4 pointer-events-none">
      {[0, 1, 2, 3, 4].map((row) => {
        const toRight = row % 2 === 1;
        return (
          <div
            key={row}
            style={
              {
                '--marquee-duration': `${34 + row * 3}s`,
                animationDelay: `${-(row * 7.5)}s`,
              } as React.CSSProperties
            }
            className={`flex w-max whitespace-nowrap will-change-transform font-poster-block uppercase text-[72px] md:text-[118px] leading-[0.9] tracking-[0.04em] text-[#E5E8CE]/[0.06] ${
              reducedMotion
                ? ''
                : toRight
                  ? 'animate-marquee-right'
                  : 'animate-marquee-left'
            }`}
          >
            <span className="shrink-0 pr-10">{MARQUEE_TEXT}</span>
            <span className="shrink-0 pr-10">{MARQUEE_TEXT}</span>
          </div>
        );
      })}
    </div>
  </div>
);

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
  onOpenPos?: () => void;
  onOpenBiometric?: () => void;
  onOpenAbout?: () => void;
}

interface ShowcaseSlide {
  id: 'school-erp' | 'pos' | 'biometric';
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
  {
    id: 'biometric',
    index: '03',
    label: 'Biometric & Hardware',
    titlePrefix: 'Elldo',
    titleAccent: 'Biometric & Hardware',
    tagline: '< 0.3s RFID & Edge Sync',
    description:
      'Smart biometric attendance, RFID gate access, and custom hardware integrations engineered for real-time automation.',
    bgSrc: 'images/products/biometric-product.jpg',
    bgAlt: 'Biometric RFID access and connected hardware integration',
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
  const productsDesktopRef = useRef<HTMLElement>(null);
  const [virtualIdx, setVirtualIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const N = SHOWCASE_SLIDES.length;
  const activeIdx = ((virtualIdx % N) + N) % N;

  const stepBy = (delta: number) => {
    if (delta === 0) return;
    setDirection(delta > 0 ? 1 : -1);
    setVirtualIdx((prev) => prev + delta);
  };

  useEffect(() => {
    if (prefersReducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      setVirtualIdx((prev) => prev + 1);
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
  const heroImageY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [0, -85]
  );

  const { scrollYProgress: productsScroll } = useScroll({
    target: productsDesktopRef,
    offset: ['start start', 'end end'],
  });
  const productsCardOpacity = useTransform(
    productsScroll,
    [0.1, 0.45],
    prefersReducedMotion ? [1, 1] : [0, 1]
  );
  const productsCardY = useTransform(
    productsScroll,
    [0.1, 0.5],
    prefersReducedMotion ? [0, 0] : [100, 0]
  );
  const productsCardScale = useTransform(
    productsScroll,
    [0.1, 0.5],
    prefersReducedMotion ? [1, 1] : [0.93, 1]
  );

  const scrollToProducts = () => {
    const desktopEl = document.getElementById('products-desktop');
    const mobileEl = document.getElementById('products');
    const target =
      desktopEl && window.getComputedStyle(desktopEl).display !== 'none'
        ? desktopEl
        : mobileEl;
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section
        id="top"
        ref={heroRef}
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#E5E8CE] text-[#1E261D] flex flex-col justify-end px-5 sm:px-8 pt-24 sm:pt-28 pb-0"
      >
        {/* Slow Drifting Orbs Behind Static Fluted Glass */}
        <motion.div
          style={{ y: bgParallaxY }}
          className="pointer-events-none absolute inset-0 opacity-[0.28]"
        >
          <ShaderBackground className="w-full h-full" />
        </motion.div>

        <div className="relative z-10 max-w-7xl w-full mx-auto flex-1 flex flex-col justify-between lg:grid lg:grid-cols-12 lg:items-end gap-6 lg:gap-4">
          {/* LEFT OF BLOCK TEXT: Eyebrow, Thinner Heading, Intro Text & Explore Products CTA */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={
              heroRevealed || prefersReducedMotion
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 20 }
            }
            transition={{ duration: 0.6, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 lg:self-center text-left flex flex-col items-start space-y-4 z-30 pb-2 lg:pb-12"
          >
            <div className="flex items-center gap-3">
              <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E261D]/75 whitespace-nowrap">
                A MODERN SUITE FOR
              </span>
              <span aria-hidden="true" className="h-px w-10 bg-[#1E261D]/25" />
            </div>

            <h1 className="font-hero-display text-3xl sm:text-4xl lg:text-[38px] xl:text-[42px] font-light tracking-[-0.025em] leading-[1.1] text-[#1E261D]">
              <span className="block">Connected</span>
              <span className="block">Operations</span>
            </h1>

            <p className="max-w-[250px] text-sm text-[#3F4A3D] leading-relaxed">
              Purpose-built software and hardware to make everyday business
              operations effortless.
            </p>

            <div className="pt-1">
              <button
                type="button"
                onClick={scrollToProducts}
                className="inline-flex items-center gap-3 px-6 py-3 rounded-full bg-[#243023] text-[#E5E8CE] text-xs sm:text-sm font-medium hover:bg-[#789575] hover:text-white active:scale-[0.98] transition-all duration-200 cursor-pointer group shadow-sm"
              >
                <span>Explore Products</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>

          {/* CENTER STAGE: Giant #789575 Block Text Behind + Hero Image at Center Bottom */}
          <div className="lg:col-span-6 relative flex flex-col items-center justify-end min-h-[400px] sm:min-h-[520px] lg:min-h-[calc(100svh-7rem)] pt-6 lg:pt-0">
            {/* Giant Block Thick Text Behind Hero Image (animates in first after site opens) */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 36, scale: 0.94 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 36, scale: 0.94 }
              }
              transition={{ duration: 0.65, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none select-none z-10 w-full flex flex-col items-center justify-center lg:absolute lg:left-1/2 lg:-translate-x-1/2 lg:w-max lg:top-[3%] xl:top-[1%]"
            >
              <div className="font-poster-block uppercase text-[#789575] text-center leading-[0.87] tracking-[-0.02em]">
                <span className="block text-[23vw] sm:text-[17.5vw] lg:text-[min(13.5vw,23svh)] xl:text-[min(204px,24.5svh)]">
                  SMARTER
                </span>
                <span className="block text-[23vw] sm:text-[17.5vw] lg:text-[min(13.5vw,23svh)] xl:text-[min(204px,24.5svh)]">
                  BUSINESS
                </span>
                <span className="block text-[23vw] sm:text-[17.5vw] lg:text-[min(13.5vw,23svh)] xl:text-[min(204px,24.5svh)]">
                  SYSTEMS
                </span>
              </div>
            </motion.div>

            {/* Hero Image Anchored at Center Bottom in Front of Block Text (enters last) */}
            <motion.div
              style={{ y: heroImageY }}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 48, scale: 0.96 }}
              animate={
                heroRevealed || prefersReducedMotion
                  ? { opacity: 1, y: 0, scale: 1 }
                  : { opacity: 0, y: 48, scale: 0.96 }
              }
              transition={{ duration: 0.75, delay: 1.52, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-20 w-full max-w-[390px] sm:max-w-[520px] lg:w-[min(680px,82svh)] xl:w-[min(740px,88svh)] lg:-translate-x-1 lg:max-w-none shrink-0 mx-auto -mt-14 sm:-mt-24 lg:mt-auto lg:pb-16 xl:pb-20"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-[78%] h-7 rounded-full bg-[#1E261D]/20 blur-xl"
              />
              <img
                src="images/hero-showcase-color.png"
                alt="Elldo Tech School ERP dashboard, POS billing terminal, and connected edge hardware"
                className="relative z-10 w-full h-auto object-contain object-bottom drop-shadow-[0_24px_40px_rgba(30,38,29,0.2)] select-none"
                draggable={false}
              />
            </motion.div>
          </div>

          {/* RIGHT OF BLOCK TEXT: 4 Trust Items (enter one by one) */}
          <div className="lg:col-span-3 lg:self-center z-30 pb-8 lg:pb-12 flex lg:justify-end">
            <div className="w-full lg:max-w-[215px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y sm:divide-y-0 lg:divide-y divide-[#1E261D]/12">
              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                animate={
                  heroRevealed || prefersReducedMotion
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: 18 }
                }
                transition={{ duration: 0.45, delay: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5 py-3 lg:first:pt-0 sm:px-3 lg:px-0"
              >
                <span className="w-10 h-10 rounded-full border border-[#1E261D]/25 bg-[#E5E8CE]/80 flex items-center justify-center shrink-0 text-[#1E261D]">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <div className="leading-snug">
                  <span className="block text-xs font-medium text-[#1E261D]">
                    100+ Schools
                  </span>
                  <span className="block text-xs text-[#3F4A3D]">
                    &amp; Businesses
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                animate={
                  heroRevealed || prefersReducedMotion
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: 18 }
                }
                transition={{ duration: 0.45, delay: 1.02, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5 py-3 sm:px-3 lg:px-0"
              >
                <span className="w-10 h-10 rounded-full border border-[#1E261D]/25 bg-[#E5E8CE]/80 flex items-center justify-center shrink-0 text-[#1E261D]">
                  <Zap className="w-4 h-4" />
                </span>
                <div className="leading-snug">
                  <span className="block text-xs font-medium text-[#1E261D]">
                    Built for
                  </span>
                  <span className="block text-xs text-[#3F4A3D]">
                    Scale &amp; Speed
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                animate={
                  heroRevealed || prefersReducedMotion
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: 18 }
                }
                transition={{ duration: 0.45, delay: 1.19, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5 py-3 sm:px-3 lg:px-0"
              >
                <span className="w-10 h-10 rounded-full border border-[#1E261D]/25 bg-[#E5E8CE]/80 flex items-center justify-center shrink-0 text-[#1E261D]">
                  <Cpu className="w-4 h-4" />
                </span>
                <div className="leading-snug">
                  <span className="block text-xs font-medium text-[#1E261D]">
                    Seamless
                  </span>
                  <span className="block text-xs text-[#3F4A3D]">
                    Hardware Sync
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
                animate={
                  heroRevealed || prefersReducedMotion
                    ? { opacity: 1, x: 0 }
                    : { opacity: 0, x: 18 }
                }
                transition={{ duration: 0.45, delay: 1.36, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-3.5 py-3 lg:last:pb-0 sm:px-3 lg:px-0"
              >
                <span className="w-10 h-10 rounded-full border border-[#1E261D]/25 bg-[#E5E8CE]/80 flex items-center justify-center shrink-0 text-[#1E261D]">
                  <Headphones className="w-4 h-4" />
                </span>
                <div className="leading-snug">
                  <span className="block text-xs font-medium text-[#1E261D]">
                    Dedicated
                  </span>
                  <span className="block text-xs text-[#3F4A3D]">
                    Support Team
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* OUR PRODUCTS SECTION — MOBILE SINGLE-CARD CAROUSEL (<md) + DESKTOP EDITORIAL STAGE (md+) */}
      <section
        id="products"
        className="md:hidden relative overflow-hidden w-full bg-[#1E261D] text-[#E5E8CE] border-t border-[#E5E8CE]/10 px-4 py-12 space-y-5"
      >
        <ProductsMovingBackdrop reducedMotion={prefersReducedMotion} />
        <div className="relative z-10 flex items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 className="font-poster-block uppercase tracking-[0.02em] text-3xl text-[#E5E8CE]">
              Our{' '}
              <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                Products
              </span>
            </h2>
            <p className="text-xs text-[#E5E8CE]/75 leading-relaxed">
              Purpose-built software and hardware for real operations.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Previous product"
              onClick={() => stepBy(-1)}
              className="w-9 h-9 rounded-full bg-[#253024] border border-[#E5E8CE]/15 flex items-center justify-center text-[#E5E8CE] hover:bg-[#789575] hover:text-white hover:border-[#789575] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next product"
              onClick={() => stepBy(1)}
              className="w-9 h-9 rounded-full bg-[#253024] border border-[#E5E8CE]/15 flex items-center justify-center text-[#E5E8CE] hover:bg-[#789575] hover:text-white hover:border-[#789575] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false} custom={direction} mode="wait">
          <motion.div
            key={`mobile-card-${currentSlide.id}`}
            custom={direction}
            initial={prefersReducedMotion ? false : { opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: -direction * 24 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 rounded-3xl bg-[#EEF0DC] border border-[#1E261D]/12 overflow-hidden shadow-[0_20px_44px_-16px_rgba(0,0,0,0.45)]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#D8DDBB]">
              <img
                src={currentSlide.bgSrc}
                alt={currentSlide.bgAlt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>

            <div className="p-5 space-y-3">
              <h3 className="font-poster-block uppercase tracking-[0.02em] text-2xl text-[#1E261D]">
                {currentSlide.titlePrefix}{' '}
                <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#4E6B4B]">
                  {currentSlide.titleAccent}
                </span>
              </h3>
              <p className="text-xs text-[#3F4A3D] leading-relaxed">
                {currentSlide.description}
              </p>
              <button
                type="button"
                onClick={() =>
                  currentSlide.id === 'school-erp'
                    ? onOpenSchoolErp?.()
                    : currentSlide.id === 'pos'
                      ? onOpenPos?.()
                      : onOpenBiometric?.()
                }
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#243023] text-[#E5E8CE] text-xs font-semibold hover:bg-[#789575] hover:text-white transition-colors cursor-pointer"
              >
                <span>Read more</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      <section
        id="products-desktop"
        ref={productsDesktopRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="hidden md:block relative w-full h-[230svh] bg-[#1E261D] text-[#E5E8CE] border-t border-[#E5E8CE]/10 scroll-mt-0"
      >
        <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center py-16 px-8">
          <ProductsMovingBackdrop reducedMotion={prefersReducedMotion} />
          <div className="relative z-10 max-w-6xl w-full mx-auto space-y-8">
            {/* Header Row: Title visible on entry; Prev/Next Nav Buttons fade in with card */}
            <div className="flex items-end justify-between gap-6">
              <div className="space-y-2">
                <h2 className="font-poster-block uppercase tracking-[0.02em] text-4xl lg:text-5xl text-[#E5E8CE]">
                  Our{' '}
                  <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                    Products
                  </span>
                </h2>
                <p className="text-sm lg:text-base text-[#E5E8CE]/75 leading-relaxed">
                  Purpose-built software and hardware engineered for real operations.
                </p>
              </div>

              <motion.div
                style={{ opacity: productsCardOpacity }}
                className="inline-flex items-center gap-2 shrink-0"
              >
                <button
                  type="button"
                  aria-label="Previous product"
                  onClick={() => stepBy(-1)}
                  className="w-11 h-11 rounded-full bg-[#253024] border border-[#E5E8CE]/15 flex items-center justify-center text-[#E5E8CE] hover:bg-[#789575] hover:text-white hover:border-[#789575] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next product"
                  onClick={() => stepBy(1)}
                  className="w-11 h-11 rounded-full bg-[#253024] border border-[#E5E8CE]/15 flex items-center justify-center text-[#E5E8CE] hover:bg-[#789575] hover:text-white hover:border-[#789575] transition-colors cursor-pointer shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            </div>

            {/* 3-Card Continuous Rectangular Coverflow Carousel Revealed on Scroll */}
            <motion.div
              style={{
                opacity: productsCardOpacity,
                y: productsCardY,
                scale: productsCardScale,
              }}
              className="relative w-full h-[380px] lg:h-[420px] flex items-center justify-center"
            >
              <AnimatePresence initial={false}>
                {[-1, 0, 1].map((offset) => {
                  const v = virtualIdx + offset;
                  const slide = SHOWCASE_SLIDES[((v % N) + N) % N];
                  const isCenter = offset === 0;
                  const targetX =
                    offset === 0 ? '0%' : offset < 0 ? '-102%' : '102%';
                  const targetScale = isCenter ? 1 : 0.84;
                  const targetOpacity = isCenter ? 1 : 0.68;
                  const enterX = direction > 0 ? '168%' : '-168%';
                  const exitX = direction > 0 ? '-168%' : '168%';

                  return (
                    <motion.div
                      key={v}
                      initial={
                        prefersReducedMotion
                          ? false
                          : { x: enterX, scale: 0.74, opacity: 0 }
                      }
                      animate={{
                        x: targetX,
                        scale: targetScale,
                        opacity: targetOpacity,
                        zIndex: isCenter ? 30 : 20,
                      }}
                      exit={
                        prefersReducedMotion
                          ? undefined
                          : { x: exitX, scale: 0.74, opacity: 0, zIndex: 10 }
                      }
                      transition={{
                        duration: 0.58,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onClick={() => {
                        if (!isCenter) stepBy(offset);
                      }}
                      className={`absolute w-[640px] lg:w-[760px] xl:w-[820px] h-[360px] lg:h-[410px] rounded-3xl bg-[#EEF0DC] border border-[#1E261D]/12 overflow-hidden shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)] grid grid-cols-12 items-stretch ${
                        isCenter ? 'cursor-default' : 'cursor-pointer hover:opacity-90'
                      }`}
                    >
                      {/* Left: Product Image */}
                      <div className="col-span-7 relative h-full overflow-hidden bg-[#D8DDBB]">
                        <img
                          src={slide.bgSrc}
                          alt={slide.bgAlt}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 w-full h-full object-cover object-center select-none"
                          draggable={false}
                        />
                      </div>

                      {/* Right: Product Copy & CTA */}
                      <div className="col-span-5 p-7 lg:p-9 flex flex-col justify-center items-start space-y-4">
                        <h3 className="font-poster-block uppercase tracking-[0.02em] text-2xl lg:text-3xl text-[#1E261D]">
                          {slide.titlePrefix}{' '}
                          <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#4E6B4B]">
                            {slide.titleAccent}
                          </span>
                        </h3>
                        <p className="text-xs lg:text-sm text-[#3F4A3D] leading-relaxed">
                          {slide.description}
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!isCenter) {
                              stepBy(offset);
                              return;
                            }
                            if (slide.id === 'school-erp') onOpenSchoolErp?.();
                            else if (slide.id === 'pos') onOpenPos?.();
                            else onOpenBiometric?.();
                          }}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#243023] text-[#E5E8CE] text-xs lg:text-sm font-semibold hover:bg-[#789575] hover:text-white transition-colors cursor-pointer group shadow-sm"
                        >
                          <span>{isCenter ? 'Read more' : 'View product'}</span>
                          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ABOUT OUR COMPANY SUMMARY SECTION (OUR THEME + REVOLVING GLOWCARDS + MISSION/VISION) */}
      <section
        id="about"
        className="relative w-full bg-[#E5E8CE] text-[#1E261D] border-t border-[#1E261D]/10 py-14 sm:py-16 lg:min-h-[100svh] lg:flex lg:items-center px-5 sm:px-8 overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 60% 55% at 82% 30%, rgba(120, 149, 117, 0.16) 0%, rgba(229, 232, 206, 0) 70%)',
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
              <h2 className="font-poster-block uppercase tracking-[0.02em] text-3xl sm:text-4xl lg:text-5xl leading-[1.06] text-[#1E261D]">
                About{' '}
                <span className="font-hero-display normal-case font-light tracking-[-0.025em] text-[#789575]">
                  Us
                </span>
              </h2>

              <h3 className="font-poster-block uppercase tracking-[0.02em] text-xl sm:text-2xl lg:text-[28px] leading-[1.18] text-[#1E261D]">
                Building a smarter, more{' '}
                <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#789575]">
                  connected
                </span>{' '}
                future.
              </h3>

              <p className="text-sm sm:text-base text-[#3F4A3D] leading-relaxed max-w-xl">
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
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#243023] text-[#E5E8CE] text-sm font-semibold hover:bg-[#789575] hover:text-white transition-colors cursor-pointer group shadow-sm"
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
              className="rounded-3xl bg-[#EEF0DC] border border-[#1E261D]/10 p-6 sm:p-7 flex items-start gap-4 shadow-[0_14px_34px_-18px_rgba(30,38,29,0.12)]"
            >
              <span className="w-12 h-12 rounded-full bg-[#789575]/16 border border-[#789575]/30 flex items-center justify-center shrink-0 text-[#789575]">
                <Target className="w-5 h-5" />
              </span>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#789575]">
                  Our Mission
                </span>
                <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#1E261D]">
                  Simplify complexity.{' '}
                  <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#789575]">
                    Engineer possibilities.
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-[#3F4A3D] leading-relaxed">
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
              className="rounded-3xl bg-[#EEF0DC] border border-[#1E261D]/10 p-6 sm:p-7 flex items-start gap-4 shadow-[0_14px_34px_-18px_rgba(30,38,29,0.12)]"
            >
              <span className="w-12 h-12 rounded-full bg-[#789575]/16 border border-[#789575]/30 flex items-center justify-center shrink-0 text-[#789575]">
                <Lightbulb className="w-5 h-5" />
              </span>
              <div className="space-y-1.5">
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#789575]">
                  Our Vision
                </span>
                <h3 className="font-poster-block uppercase tracking-[0.02em] text-lg sm:text-xl text-[#1E261D]">
                  Intelligent systems.{' '}
                  <span className="font-hero-display normal-case font-light tracking-[-0.02em] text-[#789575]">
                    Connected future.
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-[#3F4A3D] leading-relaxed">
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
