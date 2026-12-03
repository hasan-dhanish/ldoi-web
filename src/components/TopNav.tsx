import React, { useEffect, useState } from 'react';
import { Menu, X, ArrowRight } from 'lucide-react';

interface TopNavProps {
  onOpenDemoModal: () => void;
}

const NAV_LINKS = [
  { label: 'Features', href: '#features' },
  { label: 'Solutions', href: '#portals' },
  { label: 'Products', href: '#introduction' },
  { label: 'Resources', href: '#how-it-works' },
  { label: 'About Us', href: '#final-cta' },
];

export const TopNav: React.FC<TopNavProps> = ({ onOpenDemoModal }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 120);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navSurfaceClass = isScrolled
    ? 'glass-nav-top is-scrolled'
    : 'glass-nav-top';

  return (
    <header className="fixed top-5 inset-x-0 z-50 px-5 sm:px-8 pointer-events-none">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
        {/* Top Left: Glassmorphic Typographic Wordmark */}
        <a
          href="#top"
          className={`pointer-events-auto ${navSurfaceClass} flex items-baseline gap-2 px-3.5 py-2 rounded-2xl text-[#F8FAFC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]`}
        >
          <span className="text-[19px] font-bold tracking-tight">LDOI</span>
          <span className="text-[11px] font-medium tracking-wide uppercase text-white/75">
            School ERP
          </span>
        </a>

        {/* Top Center: Consistent Glassmorphic Round-Ended Menu Bar */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex pointer-events-auto ${navSurfaceClass} items-center gap-1 rounded-2xl px-3 py-1.5 text-white`}
        >
          {NAV_LINKS.map((link, idx) => (
            <React.Fragment key={link.label}>
              <a
                href={link.href}
                className="px-3.5 py-1.5 rounded-xl text-[13px] font-medium text-white/90 hover:text-white hover:bg-white/12 transition-colors"
              >
                {link.label}
              </a>
              {idx < NAV_LINKS.length - 1 && (
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-white/18"
                />
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Top Right: Detached Glassmorphic Book a Demo Button with Pop-Fill Circle */}
        <div className="hidden md:flex pointer-events-auto items-center">
          <button
            type="button"
            onClick={onOpenDemoModal}
            className={`group relative overflow-hidden ${navSurfaceClass} inline-flex items-center gap-2.5 pl-4 pr-2 py-1.5 rounded-2xl text-[13px] font-semibold text-[#F8FAFC] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]`}
          >
            {/* Expanding circle centered on the arrow badge */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-[#064E3B] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[14]"
            />
            <span className="relative z-10">Book a Demo</span>
            <span
              aria-hidden="true"
              className="relative z-10 w-7 h-7 rounded-full flex items-center justify-center text-[#D9FF43] border border-[#10B981]/35 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:border-transparent"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className={`md:hidden pointer-events-auto ${navSurfaceClass} p-2 rounded-xl text-white transition-colors cursor-pointer`}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden pointer-events-auto mx-auto max-w-7xl mt-2 rounded-2xl p-3 bg-[#09090B]/95 backdrop-blur-xl border border-white/15 text-[#F8FAFC] shadow-2xl space-y-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-xl text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 border-t border-white/15">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenDemoModal();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#064E3B] hover:bg-[#053E2F] text-[#F8FAFC] cursor-pointer"
            >
              <span>Book a Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
