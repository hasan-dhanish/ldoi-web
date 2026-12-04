import React from 'react';
import { ShaderBackground } from './ui/saddu';
import {
  CurvedCardCarousel,
  type CurvedCarouselItem,
} from './ui/CurvedCardCarousel';

interface CompanyHomePageProps {
  onOpenSchoolErp?: () => void;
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
}) => {
  return (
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
  );
};
