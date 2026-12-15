import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  Menu,
  X,
  Send,
  ChevronDown,
  GraduationCap,
  CreditCard,
  Cpu,
  MessageSquare,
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
    name: 'Elldo School ERP',
    description: 'Campus OS for attendance, fee ledger, timetables & portals.',
    status: 'Live',
    icon: <GraduationCap className="w-4 h-4" />,
    page: 'school-erp',
  },
  {
    id: 'pos-billing',
    name: 'Elldo POS & Billing',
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
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const [activeHomeSection, setActiveHomeSection] = useState<'home' | 'products' | 'contact'>('home');
  const prefersReducedMotion = useReducedMotion();
  const closeTimeoutRef = useRef<number | null>(null);

  const barRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLButtonElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const mobileBtnRef = useRef<HTMLDivElement>(null);

  const leftShiftMv = useMotionValue(0);
  const rightShiftMv = useMotionValue(0);
  const notchWidthMv = useMotionValue(580);

  // Continuous 0 -> 1 progress: 0 = floating in Hero, 1 = unified Apple notch
  const hasHeroScroll = activePage !== 'about';
  const rawProgress = useMotionValue(hasHeroScroll ? 0 : 1);
  const smoothProgress = useSpring(
    rawProgress,
    prefersReducedMotion
      ? { stiffness: 1000, damping: 100 }
      : { stiffness: 170, damping: 28, mass: 0.6 }
  );

  // Measure untransformed layout positions (offsetLeft/offsetWidth ignore CSS transform)
  // so Logo & Get in Touch never mis-measure after navigating pages or resizing while notched.
  useLayoutEffect(() => {
    const measure = () => {
      const bar = barRef.current;
      const left = leftRef.current;
      if (!bar || !left) return;

      const barW = bar.offsetWidth;
      const leftL = left.offsetLeft;
      const leftW = left.offsetWidth;
      const center = centerRef.current;
      const right = rightRef.current;
      const mobileBtn = mobileBtnRef.current;

      const isDesktop =
        center &&
        right &&
        window.getComputedStyle(center).display !== 'none';

      if (isDesktop && center && right) {
        const centerL = center.offsetLeft;
        const centerW = center.offsetWidth;
        const rightL = right.offsetLeft;
        const rightW = right.offsetWidth;
        const gap = 12;
        const leftShift = Math.max(0, centerL - (leftL + leftW) - gap);
        const rightShift = Math.max(0, rightL - (centerL + centerW) - gap);
        const notchWidth = leftW + centerW + rightW + gap * 2 + 24;
        leftShiftMv.set(leftShift);
        rightShiftMv.set(rightShift);
        notchWidthMv.set(notchWidth);
      } else if (mobileBtn) {
        const mobL = mobileBtn.offsetLeft;
        const mobW = mobileBtn.offsetWidth;
        const gap = 12;
        const total = leftW + mobW + gap + 24;
        const barCenter = barW / 2;
        const targetLeftL = barCenter - total / 2 + 12;
        const targetMobL = barCenter + total / 2 - 12 - mobW;
        const leftShift = Math.max(0, targetLeftL - leftL);
        const rightShift = Math.max(0, mobL - targetMobL);
        leftShiftMv.set(leftShift);
        rightShiftMv.set(rightShift);
        notchWidthMv.set(total);
      }
    };

    measure();
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (ro && barRef.current) ro.observe(barRef.current);
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [activePage, leftShiftMv, rightShiftMv, notchWidthMv]);

  useEffect(() => {
    const updateProgress = () => {
      if (!hasHeroScroll) {
        rawProgress.set(1);
        return;
      }
      const heroEl = document.getElementById('top') ?? document.querySelector('main section');
      const heroH = heroEl instanceof HTMLElement && heroEl.offsetHeight > 0 ? heroEl.offsetHeight : window.innerHeight;
      const start = heroH * 0.28;
      const end = heroH * 0.85;
      const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
      rawProgress.set(p);

      if (activePage !== 'home') return;

      // Track which home section is currently in view (Home & Products only)
      const triggerY = window.innerHeight * 0.38;
      const contactEl = document.getElementById('final-cta');
      const productsDesktopEl = document.getElementById('products-desktop');
      const productsMobileEl = document.getElementById('products');
      const productsEl =
        productsDesktopEl && window.getComputedStyle(productsDesktopEl).display !== 'none'
          ? productsDesktopEl
          : productsMobileEl;

      if (contactEl && contactEl.getBoundingClientRect().top <= triggerY) {
        setActiveHomeSection('contact');
      } else if (productsEl && productsEl.getBoundingClientRect().top <= triggerY) {
        setActiveHomeSection('products');
      } else {
        setActiveHomeSection('home');
      }
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [activePage, hasHeroScroll, rawProgress]);

  const headerTop = useTransform(smoothProgress, [0, 1], [20, 0]);
  const leftX = useTransform(
    [smoothProgress, leftShiftMv],
    ([p, shift]: number[]) => p * shift
  );
  const rightX = useTransform(
    [smoothProgress, rightShiftMv],
    ([p, shift]: number[]) => -p * shift
  );
  const pillBgOpacity = useTransform(smoothProgress, [0, 0.72], [1, 0]);
  const notchShellOpacity = useTransform(smoothProgress, [0.45, 0.95], [0, 1]);
  const notchShellScaleX = useTransform(smoothProgress, [0.45, 1], [1.06, 1]);
  const dividerOpacity = useTransform(smoothProgress, [0.75, 1], [0, 1]);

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

  const navShellClass = 'glass-nav-sage';
  const navTextClass = 'text-[#1E261D]';
  const navLinkClass =
    'text-[#1E261D]/85 hover:text-[#1E261D] hover:bg-[#789575]/18';
  const navDividerClass = 'bg-[#789575]/35';

  const isHomeActive = activePage === 'home' && activeHomeSection === 'home';
  const isProductPage =
    activePage === 'school-erp' ||
    activePage === 'pos' ||
    activePage === 'biometric';
  const isProductsActive =
    (activePage === 'home' && activeHomeSection === 'products') ||
    isProductPage;
  const activeProductLabel =
    activePage === 'school-erp'
      ? 'School ERP'
      : activePage === 'pos'
        ? 'POS'
        : activePage === 'biometric'
          ? 'Biometric'
          : null;
  const activeItemClass = 'bg-[#789575]/22 text-[#1E261D] font-semibold';

  return (
    <motion.header
      style={{ top: headerTop }}
      className="fixed inset-x-0 z-50 px-5 sm:px-8 pointer-events-none"
    >
      <div
        ref={barRef}
        className="relative mx-auto max-w-7xl flex items-center justify-between gap-4 py-0.5"
      >
        {/* Unified Notch Glass Shell (fades in smoothly as Logo & CTA converge) */}
        <motion.div
          aria-hidden="true"
          style={{
            width: notchWidthMv,
            opacity: notchShellOpacity,
            scaleX: notchShellScaleX,
          }}
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 top-0 bottom-0 -z-10 max-w-[calc(100vw-1rem)] ${navShellClass} !border-t-0 rounded-t-none rounded-b-[25px]`}
        >        
        </motion.div>

        {/* Brand Wordmark (glides smoothly from left edge toward center) */}
        <motion.button
          ref={leftRef}
          style={{ x: leftX }}
          type="button"
          onClick={() => onNavigate('home', 'top')}
          className={`relative pointer-events-auto flex items-center gap-2.5 px-4 py-1 rounded-full ${navTextClass} cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#789575]`}
        >
          <motion.span
            aria-hidden="true"
            style={{ opacity: pillBgOpacity }}
            className={`pointer-events-none absolute inset-0 -z-10 ${navShellClass} rounded-full`}
          />
          <img
            src="brand/elldo-icon-dark.svg"
            alt="Elldo Tech Logo"
            className="w-6 h-6 rounded-full object-contain ring-1 ring-black/10 shrink-0"
          />
          <span className="text-[17px] font-bold tracking-tight">Elldo Tech</span>
        </motion.button>

        {/* Center: Menu Bar + Sibling Dropdown */}
        <div
          ref={centerRef}
          className="hidden md:block relative pointer-events-auto"
          onMouseLeave={scheduleCloseProducts}
        >
          {/* Left Notch Divider */}
          <motion.span
            aria-hidden="true"
            style={{ opacity: dividerOpacity }}
            className={`pointer-events-none absolute -left-2.5 top-1/2 -translate-y-1/2 h-5 w-px ${navDividerClass}`}
          />
          {/* Right Notch Divider */}
          <motion.span
            aria-hidden="true"
            style={{ opacity: dividerOpacity }}
            className={`pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 h-5 w-px ${navDividerClass}`}
          />

          <nav
            aria-label="Primary Navigation"
            className={`relative flex items-center gap-1 rounded-full p-1 ${navTextClass}`}
          >
            <motion.span
              aria-hidden="true"
              style={{ opacity: pillBgOpacity }}
              className={`pointer-events-none absolute inset-0 -z-10 ${navShellClass} rounded-full`}
            />
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              className={`px-3.5 py-1.5 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                isHomeActive ? activeItemClass : navLinkClass
              }`}
            >
              Home
            </button>

            <span aria-hidden="true" className={`h-3.5 w-px ${navDividerClass}`} />

            <button
              type="button"
              aria-expanded={productsOpen}
              aria-haspopup="menu"
              onMouseEnter={openProducts}
              onClick={() => {
                setProductsOpen(false);
                onNavigate('home', 'products');
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                isProductsActive ? activeItemClass : navLinkClass
              }`}
            >
              <span>Products</span>
              {activeProductLabel && (
                <span className="text-[11px] font-semibold text-[#E5E8CE] px-2 py-0.5 rounded-full bg-[#243023] leading-none">
                  {activeProductLabel}
                </span>
              )}
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  productsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <span aria-hidden="true" className={`h-3.5 w-px ${navDividerClass}`} />

            <button
              type="button"
              onClick={() => onNavigate('about')}
              className={`px-3.5 py-1.5 rounded-full text-[14px] font-medium transition-colors cursor-pointer ${
                activePage === 'about'
                  ? activeItemClass
                  : navLinkClass
              }`}
            >
              About Us
            </button>
          </nav>

          {productsOpen && (
            <div
              role="menu"
              onMouseEnter={openProducts}
              className={`absolute left-1/2 -translate-x-1/2 top-full mt-2.5 min-w-[185px] rounded-2xl ${navShellClass} p-1.5 text-left space-y-0.5`}
            >
              {PRODUCT_ITEMS.map((item) => {
                const isSelected = item.page === activePage;

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitem"
                    onClick={() => handleProductClick(item)}
                    className={`w-full text-left px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#789575]/25 text-[#1E261D] font-semibold'
                        : navLinkClass
                    }`}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Get in Touch Button (glides smoothly from right edge toward center) */}
        <motion.div
          ref={rightRef}
          style={{ x: rightX }}
          className="hidden md:flex pointer-events-auto items-center"
        >
          <button
            type="button"
            onClick={onOpenDemoModal}
            className="group relative overflow-hidden inline-flex items-center gap-2.5 pl-4 pr-1 py-1 rounded-full text-[13.5px] font-semibold cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#789575] text-[#1E261D] hover:text-white"
          >
            <motion.span
              aria-hidden="true"
              style={{ opacity: pillBgOpacity }}
              className={`pointer-events-none absolute inset-0 -z-10 ${navShellClass} rounded-full`}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[14] bg-[#789575]"
            />
            <span className="relative z-10 transition-colors duration-300">Get in Touch</span>
            <span
              aria-hidden="true"
              className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center border transition-transform duration-300 group-hover:translate-x-0.5 group-hover:border-transparent text-white border-[#789575]/55"
            >
              <Send className="w-3.5 h-3.5 rotate-45 -translate-x-[1px]" />
            </span>
          </button>
        </motion.div>

        {/* Mobile Actions: Contact Icon (fades out on scroll) + Menu Toggle */}
        <motion.div
          ref={mobileBtnRef}
          style={{ x: rightX }}
          className="md:hidden pointer-events-auto flex items-center gap-2"
        >
          <motion.button
            type="button"
            onClick={onOpenDemoModal}
            aria-label="Contact Us"
            style={{ opacity: pillBgOpacity }}
            className="relative p-2 rounded-full text-white transition-colors cursor-pointer bg-[#789575] hover:bg-[#647F61]"
          >
            <MessageSquare className="w-4 h-4" />
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className={`relative p-2 rounded-full transition-colors cursor-pointer ${navTextClass}`}
          >
            <motion.span
              aria-hidden="true"
              style={{ opacity: pillBgOpacity }}
              className={`pointer-events-none absolute inset-0 -z-10 ${navShellClass} rounded-full`}
            />
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </motion.div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className={`md:hidden pointer-events-auto mx-auto max-w-7xl mt-2.5 rounded-2xl p-3 ${navShellClass} ${navTextClass} shadow-2xl space-y-1`}
        >
          {/* Mobile Products Accordion */}
          <div>
            <button
              type="button"
              onClick={() => setMobileProductsOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${navLinkClass}`}
            >
              <span className="inline-flex items-center gap-2">
                <span>Products</span>
                {activeProductLabel && (
                  <span className="text-[11px] font-semibold text-[#E5E8CE] px-2 py-0.5 rounded-full bg-[#243023] leading-none">
                    {activeProductLabel}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${
                  mobileProductsOpen ? 'rotate-180 text-[#789575]' : ''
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
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${
                      item.page === activePage
                        ? 'bg-[#789575]/25 text-[#1E261D] font-semibold'
                        : 'bg-[#789575]/10 hover:bg-[#789575]/20 text-[#1E261D]/90'
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onNavigate('about');
            }}
            className={`w-full text-left block px-3 py-2.5 rounded-xl text-sm font-medium cursor-pointer ${
              activePage === 'about' ? activeItemClass : navLinkClass
            }`}
          >
            About Us
          </button>
        </div>
      )}
    </motion.header>
  );
};
