import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { ShaderBackground } from './ui/saddu';
import {
  CurvedCardCarousel,
  type CurvedCarouselItem,
} from './ui/CurvedCardCarousel';

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
  onOpenAbout?: () => void;
}

const CAROUSEL_ITEMS: CurvedCarouselItem[] = [
  {
    id: 'school-erp',
    title: 'School ERP',
    category: 'Flagship · Live',
    metric: '4 Portals',
    metricLabel: 'Admin · Teacher · Parent · Student',
    iconType: 'school',
    visual: 'spark',
    isSchoolErp: true,
  },
  {
    id: 'restaurant-pos',
    title: 'Restaurant POS',
    category: 'Hospitality',
    metric: '0.4s',
    metricLabel: 'Table & Kitchen Sync',
    iconType: 'restaurant',
    visual: 'bars',
  },
  {
    id: 'cafe-management',
    title: 'Café Management',
    category: 'Counter Billing',
    metric: '98.2%',
    metricLabel: 'Cashless Checkout',
    iconType: 'cafe',
    visual: 'ring',
  },
  {
    id: 'hardware-automation',
    title: 'Hardware Automation',
    category: 'Edge Devices',
    metric: 'RFID',
    metricLabel: 'Gates & Biometric Readers',
    iconType: 'hardware',
    visual: 'nodes',
  },
  {
    id: 'smart-bells',
    title: 'Smart Bell Systems',
    category: 'Automation',
    metric: 'Auto',
    metricLabel: 'Scheduled Relay Control',
    iconType: 'bell',
    visual: 'timeline',
  },
  {
    id: 'custom-systems',
    title: 'Connected Systems',
    category: 'ERP + Hardware',
    metric: '1 Stack',
    metricLabel: 'Unified Cloud & Edge',
    iconType: 'layers',
    visual: 'pulse',
  },
];

export const CompanyHomePage: React.FC<CompanyHomePageProps> = ({
  onOpenSchoolErp,
  onOpenAbout,
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      <section
        id="top"
        className="relative min-h-[100svh] w-full overflow-hidden bg-[#F6F2EA] flex items-center px-5 sm:px-8 pt-28 pb-16"
      >
        {/* Slow Drifting Orbs Behind Static Fluted Glass */}
        <div className="pointer-events-none absolute inset-0 opacity-[0.28]">
          <ShaderBackground className="w-full h-full" />
        </div>

        <div className="relative z-10 max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-6 items-center">
          {/* LEFT COLUMN: Headline & Subtext */}
          <div className="lg:col-span-6 space-y-5 text-left">
            <h1 className="font-hero-display text-4xl sm:text-5xl lg:text-[62px] font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]">
              <span className="block">We engineer</span>
              <span className="block">what moves</span>
              <span className="block font-serif-editorial italic font-normal text-[#F26422] tracking-normal">
                business forward.
              </span>
            </h1>

            <p className="max-w-lg text-base sm:text-[18px] text-[#3F3A34] leading-relaxed">
              Purpose-built software and hardware solutions designed to make
              everyday business operations effortless.
            </p>
          </div>

          {/* RIGHT COLUMN: Seamless WebGL 3D Curved Glassmorphic Card Carousel */}
          <div className="lg:col-span-6 relative h-[360px] sm:h-[430px] flex items-center justify-center">
            <CurvedCardCarousel
              items={CAROUSEL_ITEMS}
              onOpenSchoolErp={onOpenSchoolErp}
            />
          </div>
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
    </>
  );
};
