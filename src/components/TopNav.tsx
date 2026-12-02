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
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="fixed top-5 inset-x-0 z-50 px-5 sm:px-8 pointer-events-none">
      <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
        {/* Top Left: Detached Typographic Wordmark */}
        <a
          href="#top"
          className={`pointer-events-auto flex items-baseline gap-2 px-2 py-1 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#14B8A6] ${
            scrolled ? 'text-[#092A2A]' : 'text-white'
          }`}
        >
          <span className="text-[20px] font-bold tracking-tight">LDOI</span>
          <span
            className={`text-[11px] font-medium tracking-wide uppercase ${
              scrolled ? 'text-[#294B56]' : 'text-white/75'
            }`}
          >
            School ERP
          </span>
        </a>

        {/* Top Center: Floating Round-Ended Menu Bar */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden md:flex pointer-events-auto items-center gap-1 rounded-2xl px-3 py-1.5 transition-all duration-300 ${
            scrolled
              ? 'glass-nav-scrolled text-[#092A2A]'
              : 'glass-nav-top text-white'
          }`}
        >
          {NAV_LINKS.map((link, idx) => (
            <React.Fragment key={link.label}>
              <a
                href={link.href}
                className={`px-3.5 py-1.5 rounded-xl text-[13px] font-medium transition-colors ${
                  scrolled
                    ? 'text-[#294B56] hover:text-[#092A2A] hover:bg-[#092A2A]/6'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.label}
              </a>
              {idx < NAV_LINKS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`h-3 w-px ${
                    scrolled ? 'bg-[#294B56]/15' : 'bg-white/15'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </nav>

        {/* Top Right: Detached Book a Demo Button */}
        <div className="hidden md:flex pointer-events-auto items-center">
          <button
            type="button"
            onClick={onOpenDemoModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-[13px] font-semibold bg-[#0F766E] hover:bg-[#0D625B] text-white shadow-md border border-white/15 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DD4BF]"
          >
            <span>Book a Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className={`md:hidden pointer-events-auto p-2 rounded-xl transition-colors cursor-pointer ${
            scrolled
              ? 'glass-nav-scrolled text-[#092A2A]'
              : 'glass-nav-top text-white'
          }`}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden pointer-events-auto mx-auto max-w-7xl mt-2 rounded-2xl p-3 bg-[#092A2A]/95 backdrop-blur-xl border border-white/15 text-white shadow-2xl space-y-1">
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
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#0F766E] hover:bg-[#0D625B] text-white cursor-pointer"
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
