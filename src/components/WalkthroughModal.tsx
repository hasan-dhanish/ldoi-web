import React, { useState } from 'react';
import { X, CheckCircle2, ChevronDown, ArrowRight } from 'lucide-react';
import {
  OWNER_EMAIL,
  OWNER_WHATSAPP_NUMBER,
  submitEnquiry,
  type EnquiryChannel,
} from '../lib/enquiry';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const NEED_OPTIONS = [
  'a full campus ERP',
  'attendance & RFID sync',
  'fee & billing automation',
  'a live principal walkthrough',
];

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [contactName, setContactName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [channel, setChannel] = useState<EnquiryChannel>('whatsapp');
  const [contactInfo, setContactInfo] = useState('');
  const [selectedNeed, setSelectedNeed] = useState(NEED_OPTIONS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!contactName.trim() || !schoolName.trim() || !contactInfo.trim()) return;

    if (channel === 'email' && !contactInfo.includes('@')) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (channel === 'whatsapp' && contactInfo.replace(/\D/g, '').length < 7) {
      setSubmitError('Please enter a valid WhatsApp mobile number.');
      return;
    }

    setSubmitting(true);
    const res = await submitEnquiry({
      channel,
      name: contactName.trim(),
      organization: schoolName.trim(),
      need: selectedNeed,
      contact: contactInfo.trim(),
      source: 'Book a Call Modal',
    });
    setSubmitting(false);

    if (!res.ok) {
      setSubmitError(res.error || 'Could not send enquiry. Please try again.');
      return;
    }

    if (res.mode === 'fallback' && res.fallbackUrl) {
      setFallbackUrl(res.fallbackUrl);
      window.open(res.fallbackUrl, '_blank', 'noopener,noreferrer');
    } else {
      setFallbackUrl(null);
    }
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError(null);
    setFallbackUrl(null);
    setContactName('');
    setSchoolName('');
    setChannel('whatsapp');
    setContactInfo('');
    setSelectedNeed(NEED_OPTIONS[0]);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleResetAndClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#09090B]/75 backdrop-blur-md"
    >
      <div
        className="relative w-full max-w-2xl rounded-3xl bg-[#09090B] text-[#F8FAFC] border border-white/15 shadow-2xl overflow-hidden p-7 sm:p-11"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 85% 55% at 50% 0%, rgba(6, 78, 59, 0.55) 0%, rgba(9, 9, 11, 0) 70%)',
        }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close contact dialog"
          className="absolute top-5 right-5 p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {submitted ? (
          <div className="py-8 space-y-5">
            <div className="w-11 h-11 rounded-2xl bg-[#064E3B] border border-[#10B981]/35 text-[#D9FF43] flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#10B981]">
                Demo Scheduled
              </p>
              <h2
                id="walkthrough-modal-title"
                className="font-hero-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F8FAFC]"
              >
                Thanks, {contactName}.{' '}
                <span className="font-serif-editorial italic font-normal text-[#D9FF43]">
                  We&apos;ll see {schoolName} soon.
                </span>
              </h2>
              <p className="text-sm text-white/70 max-w-md leading-relaxed">
                Our campus onboarding team received your request for{' '}
                <span className="text-white font-medium">{selectedNeed}</span>{' '}
                and will reply via{' '}
                <span className="text-white font-medium">
                  {channel === 'whatsapp' ? 'WhatsApp' : 'Email'}
                </span>{' '}
                ({contactInfo}) shortly.
              </p>
              {fallbackUrl && (
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block pt-1 text-xs font-semibold text-[#D9FF43] underline underline-offset-4 hover:text-white"
                >
                  {channel === 'whatsapp'
                    ? 'Open pre-filled WhatsApp message →'
                    : 'Open in Email app →'}
                </a>
              )}
            </div>

            <button
              type="button"
              onClick={handleResetAndClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#064E3B] hover:bg-[#053E2F] text-[#F8FAFC] border border-[#10B981]/35 transition-colors cursor-pointer"
            >
              <span>Back to Elldo Tech</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#D9FF43]" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-7">
            {/* Eyebrow + Editorial 2-line Heading */}
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wide text-[#10B981]">
                Book a Demo
              </p>
              <h2
                id="walkthrough-modal-title"
                className="font-hero-display text-3xl sm:text-[40px] font-bold tracking-tight leading-[1.1] text-[#F8FAFC]"
              >
                Let&apos;s give your campus
                <span className="block font-serif-editorial italic font-normal text-[#D9FF43] text-[1.08em] mt-0.5">
                  its calm desk
                </span>
              </h2>
            </div>

            {/* Conversational Fill-in-the-Blank Sentence */}
            <div className="font-hero-display text-xl sm:text-[26px] font-semibold leading-[1.75] text-[#F8FAFC]/95">
              <span>Hi Elldo Tech, I&apos;m </span>
              <input
                id="contact-name"
                name="contactName"
                type="text"
                required
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="your name"
                aria-label="Your name"
                className="inline-block w-36 sm:w-48 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/45 transition-colors"
              />
              <span>,</span>
              <br className="hidden sm:inline" />
              <span> from </span>
              <input
                id="contact-school"
                name="schoolName"
                type="text"
                required
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="your school"
                aria-label="Your school"
                className="inline-block w-40 sm:w-52 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/45 transition-colors"
              />
              <span>. I&apos;m looking</span>
              <br className="hidden sm:inline" />
              <span> for </span>
              <span className="relative inline-flex items-center border-b border-white/25 focus-within:border-[#D9FF43] transition-colors">
                <select
                  id="contact-need"
                  name="selectedNeed"
                  value={selectedNeed}
                  onChange={(e) => setSelectedNeed(e.target.value)}
                  aria-label="What you are looking for"
                  className="appearance-none bg-transparent pr-7 pl-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] focus:outline-none cursor-pointer"
                >
                  {NEED_OPTIONS.map((opt) => (
                    <option
                      key={opt}
                      value={opt}
                      className="bg-[#09090B] text-[#F8FAFC] not-italic font-sans text-sm"
                    >
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#D9FF43] pointer-events-none absolute right-1" />
              </span>
              <span>.</span>
              <br className="hidden sm:inline" />
              <span> Reach me via </span>
              <span
                role="group"
                aria-label="Preferred contact channel"
                className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 p-0.5 align-middle mx-1 text-xs font-sans font-semibold"
              >
                <button
                  type="button"
                  onClick={() => {
                    setChannel('whatsapp');
                    setContactInfo('');
                    setSubmitError(null);
                  }}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    channel === 'whatsapp'
                      ? 'bg-[#D9FF43] text-[#09090B]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChannel('email');
                    setContactInfo('');
                    setSubmitError(null);
                  }}
                  className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                    channel === 'email'
                      ? 'bg-[#D9FF43] text-[#09090B]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Email
                </button>
              </span>
              <span> at </span>
              <input
                id="modal-contact-info"
                name="contactInfo"
                type={channel === 'email' ? 'email' : 'tel'}
                required
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder={
                  channel === 'email'
                    ? 'your email address'
                    : 'your WhatsApp number'
                }
                aria-label={
                  channel === 'email'
                    ? 'Your email address'
                    : 'Your WhatsApp mobile number'
                }
                className="inline-block w-48 sm:w-56 bg-transparent border-b border-white/25 focus:border-[#D9FF43] focus:outline-none px-1 pb-0.5 font-serif-editorial italic font-normal text-[#D9FF43] placeholder:text-[#D9FF43]/45 transition-colors"
              />
              <span>.</span>
            </div>

            {submitError && (
              <p className="text-xs sm:text-sm font-medium text-red-400">
                {submitError}
              </p>
            )}

            {/* Primary CTA */}
            <div className="space-y-4">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#F8FAFC] hover:bg-[#D9FF43] disabled:opacity-60 text-[#09090B] shadow-lg transition-colors cursor-pointer"
              >
                <span>{submitting ? 'Sending...' : 'Request Demo'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-xs text-white/55">
                We&apos;ll reply with ideas, a rollout plan, and live walkthrough
                times.
              </p>

              {/* Direct Contact Links */}
              <div className="pt-1 flex flex-wrap items-center gap-5 text-xs font-medium text-white/80">
                <a
                  href={`https://wa.me/${OWNER_WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                >
                  WhatsApp: +91 79041 87345
                </a>
                <a
                  href={`mailto:${OWNER_EMAIL}?subject=Elldo%20Tech%20Enquiry`}
                  className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                >
                  {OWNER_EMAIL}
                </a>
                <a
                  href="#erp-preview"
                  onClick={handleResetAndClose}
                  className="border-b border-white/25 pb-0.5 hover:text-[#D9FF43] hover:border-[#D9FF43] transition-colors"
                >
                  Explore Live Workspace
                </a>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
