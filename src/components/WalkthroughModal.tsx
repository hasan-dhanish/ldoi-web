import React, { useState } from 'react';
import { X, Building2, CheckCircle2, Send } from 'lucide-react';

interface WalkthroughModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WalkthroughModal: React.FC<WalkthroughModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [schoolName, setSchoolName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [selectedFocus, setSelectedFocus] = useState<string[]>([
    'Attendance & Student Records',
    'Fee & Billing Ledger',
  ]);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const focusOptions = [
    'Attendance & Student Records',
    'Fee & Billing Ledger',
    'Timetable & Academics',
    'RFID / Biometric Hardware',
  ];

  const toggleFocus = (option: string) => {
    setSelectedFocus((prev) =>
      prev.includes(option) ? prev.filter((item) => item !== option) : [...prev, option]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schoolName.trim() || !contactName.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setSchoolName('');
    setContactName('');
    setEmail('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="walkthrough-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden">
        {/* Sheet Header */}
        <div className="px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0F4C5C] text-white flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <h2
                id="walkthrough-modal-title"
                className="text-[15px] font-semibold text-slate-900"
              >
                Book a School Walkthrough
              </h2>
              <p className="text-[11px] text-slate-500">
                Schedule an on-campus or live remote demonstration with LDOI.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sheet Body */}
        {submitted ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-11 h-11 rounded-xl bg-[#E6F0F2] text-[#0F4C5C] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-slate-900">
                Walkthrough Request Prepared
              </h3>
              <p className="text-sm text-slate-600">
                Thank you, {contactName}. Your inquiry for{' '}
                <span className="font-medium text-slate-900">{schoolName}</span> has
                been recorded for our school onboarding team.
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="px-5 py-2 rounded-lg text-sm font-medium bg-[#0F4C5C] hover:bg-[#0B3B49] text-white transition-colors cursor-pointer"
            >
              Return to Hero Page
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-slate-700">
                  School Name
                </span>
                <input
                  type="text"
                  required
                  value={schoolName}
                  onChange={(e) => setSchoolName(e.target.value)}
                  placeholder="e.g. Oakridge Public School"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B6CA8]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-slate-700">
                  Your Name &amp; Role
                </span>
                <input
                  type="text"
                  required
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder="e.g. Principal / Administrator"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B6CA8]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-slate-700">
                Official Email or Phone
              </span>
              <input
                type="text"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="principal@school.edu"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-[#1B6CA8]"
              />
            </label>

            <div className="space-y-2">
              <span className="text-[12px] font-medium text-slate-700 block">
                Modules to Demonstrate
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {focusOptions.map((opt) => {
                  const active = selectedFocus.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleFocus(opt)}
                      className={`px-3 py-2 rounded-lg text-[12px] font-medium text-left border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E8F2FA] border-[#1B6CA8] text-[#0F4C5C]'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-200">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-[#0F4C5C] hover:bg-[#0B3B49] text-white transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Request Walkthrough</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
