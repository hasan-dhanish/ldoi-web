import React, { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import {
  Menu,
  X,
  ArrowRight,
  ChevronDown,
  GraduationCap,
  CreditCard,
  Cpu,
} from 'lucide-react';

export type SitePage = 'home' | 'school-erp' | 'pos' | 'biometric' | 'about';

interface TopNavProps {
  activePage: SitePage;
  onNavigate: (page: SitePage, sectionId?: string) => void;
  onOpenDemoModal: () => void;
}

interface ProductMenuItem {
  id: string;
  name: string;
  description: string;
  status: 'Live' | 'Coming Soon';
  icon: React.ReactNode;
  page?: SitePage;
  sectionId?: string;
}

const PRODUCT_ITEMS: ProductMenuItem[] = [
  {
    id: 'school-erp',
    name: 'LDOI School ERP',
    description: 'Campus OS for attendance, fee ledger, timetables & portals.',
    status: 'Live',
    icon: <GraduationCap className="w-4 h-4" />,
    page: 'school-erp',
  },
  {
    id: 'pos-billing',
    name: 'LDOI POS & Billing',
    description: 'Fast counter billing, inventory & cashless campus payments.',
    status: 'Coming Soon',
    icon: <CreditCard className="w-4 h-4" />,
    page: 'pos',
  },
  {
    id: 'hardware',
    name: 'Biometric & RFID System',
    description: 'RFID turnstiles, biometric readers & smart bell controllers.',
    status: 'Coming Soon',
    icon: <Cpu className="w-4 h-4" />,
    page: 'biometric',
  },
];

export const TopNav: React.FC<TopNavProps> = ({
  activePage,
  onNavigate,
  onOpenDemoModal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(true);
  const [isNotched, setIsNotched] = useState(activePage !== 'home');
  const prefersReducedMotion = useReducedMotion();
  const closeTimeoutRef = useRef<number | null>(null);

  const notchTransition = prefersReducedMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 280, damping: 28, mass: 0.85 };

  useEffect(() => {
    const updateNotch = () => {
      if (activePage !== 'home') {
        setIsNotched(true);
        return;
      }
      const heroEl = document.getElementById('top');
      const threshold = heroEl
        ? heroEl.offsetHeight * 0.72
        : window.innerHeight * 0.72;
      setIsNotched(window.scrollY >= threshold);
    };

    updateNotch();
    window.addEventListener('scroll', updateNotch, { passive: true });
    window.addEventListener('resize', updateNotch, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateNotch);
      window.removeEventListener('resize', updateNotch);
    };
  }, [activePage]);

  const openProducts = () => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setProductsOpen(true);
  };

  const scheduleCloseProducts = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setProductsOpen(false);
    }, 140);
  };

  const handleProductClick = (item: ProductMenuItem) => {
    setProductsOpen(false);
    setMobileOpen(false);
    if (item.page === 'school-erp') {
      onNavigate('school-erp');
    } else {
      onNavigate('home', item.sectionId);
    }
  };

  return (
    <LayoutGroup>
      <header
        className={`fixed inset-x-0 z-50 pointer-events-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isNotched ? 'top-0 px-3 sm:px-6' : 'top-5 px-5 sm:px-8'
        }`}
      >
        <motion.div
          layout
          transition={notchTransition}
          className={`relative mx-auto flex items-center ${
            isNotched
              ? 'w-fit max-w-[calc(100vw-1.5rem)] justify-center gap-2 sm:gap-2.5 px-2.5 sm:px-3 py-1.5 pointer-events-auto'
              : 'w-full max-w-7xl justify-between gap-4'
          }`}
        >
          {/* Sibling glassmorphic shell so nested dropdown keeps full Chromium backdrop-filter blur */}
          {isNotched && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 glass-nav-top !border-t-0 rounded-t-none rounded-b-[22px]"
            />
          )}
          {/* Brand Wordmark */}
          <motion.button
            layout="position"
            transition={notchTransition}
            type="button"
            onClick={() => onNavigate('home', 'top')}
            className={`pointer-events-auto flex items-center text-[#F8FAFC] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] transition-colors duration-300 ${
              isNotched
                ? 'gap-2 px-2.5 py-1 rounded-xl hover:bg-white/10'
                : 'glass-nav-top gap-2.5 px-3.5 py-1.5 rounded-2xl'
            }`}
          >
            <img
              src="images/ldoi-logo.jpg"
              alt="LDOI Logo"
              className="w-6 h-6 rounded-lg object-cover ring-1 ring-white/15 shrink-0"
            />
            <span
              className={`font-bold tracking-tight transition-all duration-300 ${
                isNotched ? 'text-[16px]' : 'text-[19px]'
              }`}
            >
              LDOI
            </span>
          </motion.button>

          {isNotched && (
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.25 }}
              aria-hidden="true"
              className="hidden md:block h-4 w-px bg-white/15"
            />
          )}

          {/* Center: Menu Bar + Sibling Dropdown */}
          <motion.div
            layout="position"
            transition={notchTransition}
            className="hidden md:block relative pointer-events-auto"
            onMouseLeave={scheduleCloseProducts}
          >
          <nav
            aria-label="Primary Navigation"
            className={`flex items-center gap-0.5 text-white transition-all duration-300 ${
              isNotched
                ? 'px-1 py-0.5 rounded-xl bg-transparent'
                : 'glass-nav-top gap-1 rounded-2xl px-3 py-1.5'
            }`}
          >
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              className="px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
            >
              Home
            </button>

            <span aria-hidden="true" className="h-3 w-px bg-white/18" />

            <button
              type="button"
              aria-expanded={productsOpen}
              aria-haspopup="menu"
              onMouseEnter={openProducts}
              onClick={() => {
                setProductsOpen(false);
                onNavigate('home', 'products');
              }}
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
            >
              <span>Products</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  productsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <span aria-hidden="true" className="h-3 w-px bg-white/18" />

            <button
              type="button"
              onClick={() => onNavigate('home', 'solutions')}
              className="px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/12 transition-colors cursor-pointer"
            >
              Solutions
            </button>

            <span aria-hidden="true" className="h-3 w-px bg-white/18" />

            <button
              type="button"
              onClick={() => onNavigate('about')}
              className={`px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                activePage === 'about'
                  ? 'bg-white/15 text-white'
                  : 'text-white/90 hover:text-white hover:bg-white/12'
              }`}
            >
              About Us
            </button>
          </nav>

          {productsOpen && (
            <div
              role="menu"
              onMouseEnter={openProducts}
              className="absolute left-1/2 -translate-x-1/2 top-full mt-2.5 min-w-[185px] rounded-2xl glass-nav-top p-1.5 text-left space-y-0.5"
            >
              {PRODUCT_ITEMS.map((item) => {
                const isSelected =
                  item.page === 'school-erp' && activePage === 'school-erp';

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleProductClick(item)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-white/15 text-white'
                        : 'text-white/90 hover:text-white hover:bg-white/12'
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
          </motion.div>

          {isNotched && (
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.25 }}
              aria-hidden="true"
              className="hidden md:block h-4 w-px bg-white/15"
            />
          )}

          {/* Right: Book a Call Button (attached inside notch when docked) */}
          <motion.div
            layout="position"
            transition={notchTransition}
            className="hidden md:flex pointer-events-auto items-center"
          >
            <button
              type="button"
              onClick={onOpenDemoModal}
              className={`group relative overflow-hidden inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 text-[13px] font-semibold text-[#F8FAFC] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] ${
                isNotched
                  ? 'rounded-full bg-white/8 hover:bg-white/14 border border-white/12'
                  : 'glass-nav-top gap-2.5 pl-4 pr-2 py-1.5 rounded-2xl'
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[14] ${
                  activePage === 'home' ? 'bg-[#F25C19]' : 'bg-[#064E3B]'
                }`}
              />
              <span className="relative z-10">Book a Call</span>
              <span
                aria-hidden="true"
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center border transition-transform duration-300 group-hover:translate-x-0.5 group-hover:border-transparent ${
                  activePage === 'home'
                    ? 'text-white border-[#F25C19]/45'
                    : 'text-[#D9FF43] border-[#10B981]/35'
                }`}
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </motion.div>

          {/* Mobile Toggle */}
          <motion.button
            layout="position"
            transition={notchTransition}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={`md:hidden pointer-events-auto p-2 rounded-xl text-white transition-colors cursor-pointer ${
              isNotched ? 'hover:bg-white/10' : 'glass-nav-top'
            }`}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </motion.div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden pointer-events-auto mx-auto max-w-7xl mt-2 rounded-2xl p-3 bg-[#09090B]/95 backdrop-blur-xl border border-white/15 text-[#F8FAFC] shadow-2xl space-y-1">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('home', 'top');
            }}
            className="w-full text-left block px-3 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            Home
          </button>

          {/* Mobile Products Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileProductsOpen((prev) => !prev)}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <span>Products</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileProductsOpen ? 'rotate-180 text-[#D9FF43]' : ''
                }`}
              />
            </button>
            {mobileProductsOpen && (
              <div className="pl-3 pr-1 py-1 space-y-1">
                {PRODUCT_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleProductClick(item)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium bg-white/[0.04] hover:bg-white/10 text-white/90 cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-[#10B981]">{item.icon}</span>
                      <span>{item.name}</span>
                    </span>
                    <span
                      className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        item.status === 'Live'
                          ? 'bg-[#D9FF43] text-[#09090B]'
                          : 'bg-white/10 text-white/60'
                      }`}
                    >
                      {item.status}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('home', 'solutions');
            }}
            className="w-full text-left block px-3 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            Solutions
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('about');
            }}
            className="w-full text-left block px-3 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            About Us
          </button>

          <div className="pt-2 border-t border-white/15">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDemoModal();
              }}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-[#F8FAFC] cursor-pointer ${
                activePage === 'home'
                  ? 'bg-[#F25C19] hover:bg-[#D94A0B]'
                  : 'bg-[#064E3B] hover:bg-[#053E2F]'
              }`}
            >
              <span>Book a Call</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      </header>
    </LayoutGroup>
  );
};
