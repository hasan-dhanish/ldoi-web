import { useState } from 'react';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { LaptopShowcaseSection } from './components/LaptopShowcaseSection';
import { IntroductionSection } from './components/IntroductionSection';
import { FeaturesSection } from './components/FeaturesSection';
import { PortalsSection } from './components/PortalsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { WalkthroughModal } from './components/WalkthroughModal';
import { InteractiveDemoModal } from './components/InteractiveDemoModal';

export function App() {
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F9F8] text-[#092A2A] flex flex-col">
      <TopNav onOpenDemoModal={() => setWalkthroughOpen(true)} />

      <main className="flex-1">
        <HeroSection onWatchInteractiveDemo={() => setDemoModalOpen(true)} />
        <LaptopShowcaseSection />
        <IntroductionSection
          onOpenInteractiveDemo={() => setDemoModalOpen(true)}
        />
        <FeaturesSection />
        <PortalsSection />
        <HowItWorksSection />
        <FinalCtaSection onScheduleDemo={() => setWalkthroughOpen(true)} />
      </main>

      <footer className="py-10 px-4 sm:px-8 bg-[#092A2A] border-t border-white/10 text-white/75 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-white tracking-tight">
              LDOI
            </span>
            <span className="text-xs text-white/60">
              School ERP &amp; Connected Campus Systems
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <a href="#features" className="hover:text-white transition-colors">
              Features
            </a>
            <a href="#portals" className="hover:text-white transition-colors">
              Solutions
            </a>
            <a href="#introduction" className="hover:text-white transition-colors">
              Products
            </a>
            <a href="#how-it-works" className="hover:text-white transition-colors">
              Resources
            </a>
            <a href="#final-cta" className="hover:text-white transition-colors">
              About Us
            </a>
          </div>
        </div>
      </footer>

      <WalkthroughModal
        isOpen={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
      />
      <InteractiveDemoModal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
      />
    </div>
  );
}

export default App;
