import React from 'react';
import { HeroSection } from './HeroSection';
import { LaptopShowcaseSection } from './LaptopShowcaseSection';
import { IntroductionSection } from './IntroductionSection';
import { PortalsSection } from './PortalsSection';
import { HowItWorksSection } from './HowItWorksSection';
import { FinalCtaSection } from './FinalCtaSection';

export const SchoolErpPage: React.FC = () => {
  return (
    <>
      <HeroSection />
      <LaptopShowcaseSection />
      <IntroductionSection />
      <PortalsSection />
      <HowItWorksSection />
      <FinalCtaSection variant="school-erp" />
    </>
  );
};
