import React, { useState } from 'react';
import { HeroSection } from './HeroSection';
import { LaptopShowcaseSection } from './LaptopShowcaseSection';
import { IntroductionSection } from './IntroductionSection';
import { PortalsSection } from './PortalsSection';
import { HowItWorksSection } from './HowItWorksSection';
import { SubscriptionSection } from './SubscriptionSection';
import { FinalCtaSection, type EnquiryPrefill } from './FinalCtaSection';

export const SchoolErpPage: React.FC = () => {
  const [planEnquiry, setPlanEnquiry] = useState<EnquiryPrefill | null>(null);

  const handleSelectPlan = (summary: string) => {
    setPlanEnquiry({
      text: summary,
      nonce: Date.now(),
    });
  };

  return (
    <div className="school-erp-theme">
      <HeroSection />
      <LaptopShowcaseSection />
      <IntroductionSection />
      <PortalsSection />
      <HowItWorksSection />
      <SubscriptionSection onSelectPlan={handleSelectPlan} />
      <FinalCtaSection variant="school-erp" prefillEnquiry={planEnquiry} />
    </div>
  );
};
