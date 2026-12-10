import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import Lenis from 'lenis';
import { TopNav, type SitePage } from './components/TopNav';
import { CompanyHomePage } from './components/CompanyHomePage';
import { SiteLoader } from './components/ui/SiteLoader';

const SchoolErpPage = lazy(() =>
  import('./components/SchoolErpPage').then((m) => ({ default: m.SchoolErpPage }))
);
const AboutUsPage = lazy(() =>
  import('./components/AboutUsPage').then((m) => ({ default: m.AboutUsPage }))
);
const ProductDetailPage = lazy(() =>
  import('./components/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  }))
);

function getPageFromHash(): SitePage {
  if (typeof window === 'undefined') return 'home';
  if (window.location.hash.startsWith('#/school-erp')) return 'school-erp';
  if (window.location.hash.startsWith('#/pos')) return 'pos';
  if (window.location.hash.startsWith('#/biometric')) return 'biometric';
  if (window.location.hash.startsWith('#/about')) return 'about';
  return 'home';
}

export function App() {
  const [activePage, setActivePage] = useState<SitePage>(getPageFromHash);

  // Smooth inertia scroll throughout the entire website (scroll + smooth stop)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback(
    (page: SitePage, sectionId?: string) => {
      const targetHash =
        page === 'school-erp'
          ? '#/school-erp'
          : page === 'pos'
            ? '#/pos'
            : page === 'biometric'
              ? '#/biometric'
              : page === 'about'
                ? '#/about'
                : '#/';
      if (window.location.hash !== targetHash) {
        window.history.pushState(null, '', targetHash);
      }

      const isPageChange = page !== activePage;
      setActivePage(page);

      const scrollTarget = () => {
        if (sectionId) {
          const el = document.getElementById(sectionId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
            return;
          }
        }
        window.scrollTo({ top: 0, behavior: isPageChange ? 'auto' : 'smooth' });
      };

      if (isPageChange) {
        window.scrollTo({ top: 0, behavior: 'auto' });
        if (sectionId) {
          window.setTimeout(scrollTarget, 60);
        }
      } else {
        scrollTarget();
      }
    },
    [activePage]
  );

  const scrollToContact = () => {
    const el = document.getElementById('final-cta');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigateTo('home', 'final-cta');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#18181B] flex flex-col">
      <SiteLoader />
      <TopNav
        activePage={activePage}
        onNavigate={navigateTo}
        onOpenDemoModal={scrollToContact}
      />

      <main className="flex-1">
        <Suspense
          fallback={
            <div className="min-h-[100svh] w-full bg-[#09090B]" />
          }
        >
          {activePage === 'school-erp' ? (
            <SchoolErpPage />
          ) : activePage === 'pos' || activePage === 'biometric' ? (
            <ProductDetailPage
              product={activePage}
              onBackHome={() => navigateTo('home', 'products')}
            />
          ) : activePage === 'about' ? (
            <AboutUsPage onBackHome={() => navigateTo('home', 'top')} />
          ) : (
            <CompanyHomePage
              onOpenSchoolErp={() => navigateTo('school-erp')}
              onOpenPos={() => navigateTo('pos')}
              onOpenBiometric={() => navigateTo('biometric')}
              onOpenAbout={() => navigateTo('about')}
            />
          )}
        </Suspense>
      </main>

      <footer className="py-10 px-4 sm:px-8 bg-[#09090B] border-t border-white/10 text-white/75 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateTo('home', 'top')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <img
              src="brand/elldo-lockup-dark.svg"
              alt="Elldo Tech Logo"
              className="h-7 w-auto object-contain shrink-0"
            />
            <span className="hidden sm:inline text-xs text-white/60">
              ERP, POS &amp; Connected Hardware Systems
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-5 text-xs">
            <button
              type="button"
              onClick={() => navigateTo('home', 'top')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => navigateTo('school-erp')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              School ERP
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'products')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Products
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'solutions')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Solutions
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'about')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => navigateTo('home', 'final-cta')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Contact Us
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
