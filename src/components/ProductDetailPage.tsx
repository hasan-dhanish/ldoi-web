import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Cpu, CreditCard } from 'lucide-react';
import { FinalCtaSection } from './FinalCtaSection';

export type DedicatedProductKey = 'pos' | 'biometric';

interface ProductDetailConfig {
  id: DedicatedProductKey;
  eyebrow: string;
  status: string;
  title: string;
  italicAccent: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  icon: React.ComponentType<{ className?: string }>;
  highlights: Array<{ label: string; detail: string }>;
  capabilities: string[];
}

const PRODUCT_CONFIGS: Record<DedicatedProductKey, ProductDetailConfig> = {
  pos: {
    id: 'pos',
    eyebrow: 'Elldo POS & Billing',
    status: 'Coming Soon · Early Access',
    title: 'Built for fast tables,',
    italicAccent: 'counters & kitchens.',
    subtitle:
      'High-speed restaurant, café, and campus counter billing with 0.4s table-to-kitchen sync, live inventory tracking, and seamless cashless checkout.',
    imageSrc: 'images/products/pos-cutout.webp',
    imageAlt: 'Elldo Countertop POS Terminal',
    icon: CreditCard,
    highlights: [
      { label: '0.4s Sync', detail: 'Instant table-to-kitchen ticket routing' },
      { label: 'Offline Ready', detail: 'Local edge queue keeps billing running' },
      { label: 'Cashless', detail: 'Card, UPI, RFID & split-bill support' },
    ],
    capabilities: [
      'Interactive Floor & Table Map with live occupancy',
      'Kitchen Display System (KDS) & automated printer routing',
      'Real-time recipe & stock deduction per order',
      'Unified campus/branch analytics synced to the cloud',
    ],
  },
  biometric: {
    id: 'biometric',
    eyebrow: 'Elldo Biometric & RFID',
    status: 'Coming Soon · Edge Hardware',
    title: 'Zero-friction access &',
    italicAccent: 'live attendance.',
    subtitle:
      'Purpose-built matte-black RFID and biometric attendance terminals engineered to sync every tap, scan, and gate entry directly with your ERP.',
    imageSrc: 'images/products/biometric-product.jpg',
    imageAlt: 'Elldo Biometric and RFID Terminal',
    icon: Cpu,
    highlights: [
      { label: '< 0.3s Verify', detail: 'Instant RFID & biometric recognition' },
      { label: 'ERP Native', detail: 'Direct sync to School ERP & HR logs' },
      { label: 'Smart Relays', detail: 'Drives turnstiles, locks & smart bells' },
    ],
    capabilities: [
      'Dual RFID + fingerprint / facial verification modules',
      'Automated parent & admin arrival notifications',
      'Offline buffer memory with automatic cloud reconciliation',
      'Weather-sealed anodized aluminum chassis for gates & walls',
    ],
  },
};

interface ProductDetailPageProps {
  product: DedicatedProductKey;
  onBackHome: () => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  onBackHome,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const cfg = PRODUCT_CONFIGS[product];
  const Icon = cfg.icon;

  return (
    <div className="bg-[#F6F2EA] text-[#181716]">
      <section className="relative pt-28 sm:pt-32 pb-20 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#3F3A34] hover:text-[#F26422] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#181716] text-[#F6F2EA]">
                  <Icon className="w-4 h-4" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#F26422]">
                  {cfg.eyebrow}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#EFE9DD] border border-[#181716]/12 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#3F3A34]">
                  {cfg.status}
                </span>
              </div>

              <h1 className="font-hero-display text-4xl sm:text-5xl font-bold tracking-[-0.03em] leading-[1.06] text-[#181716]">
                {cfg.title}{' '}
                <span className="block font-serif-editorial italic font-normal text-[#F26422] tracking-normal mt-0.5">
                  {cfg.italicAccent}
                </span>
              </h1>

              <p className="text-base sm:text-[18px] text-[#3F3A34] leading-relaxed">
                {cfg.subtitle}
              </p>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-[#181716]/12">
                {cfg.highlights.map((h) => (
                  <div key={h.label}>
                    <div className="font-hero-display text-lg font-bold text-[#181716]">
                      {h.label}
                    </div>
                    <div className="text-xs text-[#3F3A34]/80 leading-snug mt-0.5">
                      {h.detail}
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-2">
                {cfg.capabilities.map((cap) => (
                  <div
                    key={cap}
                    className="flex items-start gap-2.5 text-sm text-[#181716]"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#F26422] shrink-0 mt-0.5" />
                    <span>{cap}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('final-cta')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#181716] text-[#F6F2EA] text-sm font-semibold hover:bg-[#F26422] transition-colors cursor-pointer group"
                >
                  <span>Request Early Access</span>
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                </button>
              </div>
            </motion.div>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6"
            >
              <div className="rounded-3xl overflow-hidden bg-[#EDE6D9] border border-[#181716]/12 shadow-[0_24px_60px_-18px_rgba(24,23,22,0.16)] aspect-[16/10]">
                <img
                  src={cfg.imageSrc}
                  alt={cfg.imageAlt}
                  className={
                    cfg.id === 'pos'
                      ? 'w-full h-full object-contain p-6'
                      : 'w-full h-full object-cover'
                  }
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <FinalCtaSection
        variant="company"
        prefillEnquiry={{
          text: `Interested in ${cfg.eyebrow} — would like a walkthrough.`,
          nonce: 1,
        }}
      />
    </div>
  );
};
