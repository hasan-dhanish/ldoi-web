import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { LaptopShowcaseSection } from './components/LaptopShowcaseSection';
import { IntroductionSection } from './components/IntroductionSection';
import { PortalsSection } from './components/PortalsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { FinalCtaSection } from './components/FinalCtaSection';

export function App() {
  const scrollToContact = () => {
    const el = document.getElementById('final-cta');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#18181B] flex flex-col">
      <TopNav onOpenDemoModal={scrollToContact} />

      <main className="flex-1">
        <HeroSection />
        <LaptopShowcaseSection />
        <IntroductionSection />
        <PortalsSection />
        <HowItWorksSection />
        <FinalCtaSection />
      </main>

      <footer className="py-10 px-4 sm:px-8 bg-[#09090B] border-t border-white/10 text-white/75 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img
              src="images/ldoi-logo.jpg"
              alt="LDOI Logo"
              className="w-6 h-6 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
            />
            <div className="flex items-baseline gap-2">
              <span className="text-base font-bold text-white tracking-tight">
                LDOI
              </span>
              <span className="text-xs text-white/60">
                School ERP &amp; Connected Campus Systems
              </span>
            </div>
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
    </div>
  );
}

export default App;
