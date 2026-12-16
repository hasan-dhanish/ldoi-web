import React from 'react';
import { ArrowUp, ArrowUpRight, Mail, MessageSquare } from 'lucide-react';
import { OWNER_EMAIL, OWNER_WHATSAPP_NUMBER } from '../lib/enquiry';
import type { SitePage } from './TopNav';

interface SiteFooterProps {
  onNavigate: (page: SitePage, sectionId?: string) => void;
  onOpenDemoModal: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  onNavigate,
  onOpenDemoModal,
}) => {
  const year = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative overflow-hidden bg-[#1E261D] text-[#E5E8CE] border-t border-[#E5E8CE]/12">
      {/* Subtle sage ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 w-[640px] h-[260px] rounded-full bg-[#789575]/12 blur-[110px]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-16 pb-8">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[#E5E8CE]/12">
          {/* Brand Column */}
          <div className="lg:col-span-5 flex flex-col items-start space-y-5">
            <button
              type="button"
              onClick={() => onNavigate('home', 'top')}
              className="flex items-center gap-3 text-left cursor-pointer group"
            >
              <img
                src="brand/elldo-lockup-dark.svg"
                alt="Elldo Tech"
                className="h-8 w-auto object-contain shrink-0 transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </button>

            <p className="max-w-sm text-sm text-[#E5E8CE]/75 leading-relaxed">
              Purpose-built ERP, POS &amp; connected hardware systems engineered
              to make everyday school and business operations effortless.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={`https://wa.me/${OWNER_WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#789575] text-[#1E261D] text-xs font-semibold hover:bg-[#E5E8CE] transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>

              <a
                href={`mailto:${OWNER_EMAIL}?subject=Elldo%20Tech%20Enquiry`}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E5E8CE]/20 bg-[#243023]/70 text-[#E5E8CE] text-xs font-medium hover:border-[#789575] hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#789575]" />
                <span>Email Us</span>
              </a>
            </div>
          </div>

          {/* Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8 lg:pl-6">
            {/* Products */}
            <div className="space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#789575]">
                Products
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E5E8CE]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('school-erp')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Elldo School ERP
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('pos')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    POS &amp; Billing
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('biometric')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Biometric &amp; RFID
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'products')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    All Products
                  </button>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div className="space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#789575]">
                Company
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E5E8CE]/80">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'top')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'what-we-do')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    What We Do
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    About Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenDemoModal}
                    className="hover:text-white transition-colors cursor-pointer text-left"
                  >
                    Book a Demo
                  </button>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div className="col-span-2 sm:col-span-1 space-y-3.5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#789575]">
                Get in Touch
              </h3>
              <ul className="space-y-2.5 text-sm text-[#E5E8CE]/80">
                <li>
                  <a
                    href={`https://wa.me/${OWNER_WHATSAPP_NUMBER}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors break-all"
                  >
                    +91 79041 87345
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${OWNER_EMAIL}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {OWNER_EMAIL}
                  </a>
                </li>
                <li className="pt-1 text-xs text-[#E5E8CE]/55 leading-relaxed">
                  Software &amp; edge hardware tailored for schools and modern
                  businesses.
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Back-to-Top Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#E5E8CE]/60">
          <p>&copy; {year} Elldo Tech. All rights reserved.</p>

          <div className="flex items-center gap-5">
            <span className="hidden sm:inline text-[#E5E8CE]/50">
              Connected Operations Suite
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E8CE]/15 bg-[#243023]/60 text-[#E5E8CE]/85 hover:text-white hover:border-[#789575] transition-colors cursor-pointer"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
