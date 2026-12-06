import { useCallback, useEffect, useState } from 'react';
import { TopNav, type SitePage } from './components/TopNav';
import { CompanyHomePage } from './components/CompanyHomePage';
import { SchoolErpPage } from './components/SchoolErpPage';
import { AboutUsPage } from './components/AboutUsPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { SiteLoader } from './components/ui/SiteLoader';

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
      </main>

      <footer className="py-10 px-4 sm:px-8 bg-[#09090B] border-t border-white/10 text-white/75 text-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigateTo('home', 'top')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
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
                ERP, POS &amp; Connected Hardware Systems
              </span>
            </div>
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
