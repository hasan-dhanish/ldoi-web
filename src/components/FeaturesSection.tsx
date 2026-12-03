import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Users,
  UserCog,
  CalendarCheck2,
  CalendarClock,
  FileSpreadsheet,
  Receipt,
  MessageSquare,
  Bus,
  BookOpen,
  PackageCheck,
  LineChart,
} from 'lucide-react';

interface FeatureItem {
  title: string;
  description: string;
  icon: React.ReactNode;
  spanClass: string;
  tone: 'light' | 'slate' | 'teal';
  previewTag?: string;
}

const FEATURES: FeatureItem[] = [
  {
    title: 'Student Information Management',
    description:
      'Complete digital student profiles covering admissions, guardian contacts, medical notes, academic progression, and document archives.',
    icon: <Users className="w-5 h-5" />,
    spanClass: 'lg:col-span-2',
    tone: 'light',
    previewTag: 'Core Registry',
  },
  {
    title: 'Teacher & Staff Management',
    description:
      'Faculty directories, subject allocations, leave tracking, and payroll-ready attendance logs.',
    icon: <UserCog className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'slate',
  },
  {
    title: 'Attendance Management',
    description:
      'Fast classroom roll calls with instant parent alerts and optional RFID or biometric terminal sync.',
    icon: <CalendarCheck2 className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Timetable Management',
    description:
      'Conflict-free class scheduling, room assignments, and substitute teacher coverage in seconds.',
    icon: <CalendarClock className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Examination Management',
    description:
      'Structured exam calendars, gradebook entry, grading scales, and printable report cards.',
    icon: <FileSpreadsheet className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Fee & Payment Management',
    description:
      'Automated term invoicing, installment tracking, digital receipts, and clear overdue follow-up workflows.',
    icon: <Receipt className="w-5 h-5" />,
    spanClass: 'lg:col-span-2',
    tone: 'light',
    previewTag: 'Finance Engine',
  },
  {
    title: 'Parent Communication',
    description:
      'Direct announcements, attendance updates, and circular notices without scattered chat groups.',
    icon: <MessageSquare className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Transport Management',
    description:
      'Route mapping, bus stop rosters, driver logs, and vehicle maintenance reminders.',
    icon: <Bus className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Library Management',
    description:
      'Book cataloguing, barcode issue and return tracking, and overdue return notices.',
    icon: <BookOpen className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Inventory Management',
    description:
      'Track lab equipment, uniforms, stationery stock levels, and vendor purchase orders.',
    icon: <PackageCheck className="w-5 h-5" />,
    spanClass: 'lg:col-span-1',
    tone: 'light',
  },
  {
    title: 'Reports & Analytics',
    description:
      'Clear executive summaries across attendance trends, fee collection status, and academic performance for school leadership.',
    icon: <LineChart className="w-5 h-5" />,
    spanClass: 'md:col-span-2 lg:col-span-4',
    tone: 'teal',
    previewTag: 'Leadership Insights',
  },
];

export const FeaturesSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="features"
      className="py-24 px-4 sm:px-8 bg-[#F1F4F4] border-y border-[#294B56]/10"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="max-w-2xl space-y-3">
          <span className="text-[12px] font-semibold uppercase tracking-widest text-[#0876A9]">
            Core Capabilities
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#092A2A]">
            Eleven integrated modules. Zero fragmented tools.
          </h2>
          <p className="text-base text-[#294B56] leading-relaxed">
            Every department operates on the same source of truth, tailored to
            how modern schools actually run day to day.
          </p>
        </div>

        {/* Varied Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature, index) => {
            const isTeal = feature.tone === 'teal';
            const isSlate = feature.tone === 'slate';

            return (
              <motion.article
                key={feature.title}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.45,
                  delay: Math.min(index * 0.04, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`${feature.spanClass} rounded-2xl p-6 border transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-5 ${
                  isTeal
                    ? 'bg-[#092A2A] text-white border-[#092A2A] shadow-lg'
                    : isSlate
                    ? 'bg-[#294B56] text-white border-[#294B56] shadow-md'
                    : 'bg-white text-[#092A2A] border-[#294B56]/15 hover:border-[#0876A9]/45 shadow-xs hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      isTeal || isSlate
                        ? 'bg-white/12 text-[#38BDF8]'
                        : 'bg-[#0876A9]/10 text-[#0876A9]'
                    }`}
                  >
                    {feature.icon}
                  </div>
                  {feature.previewTag && (
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-md ${
                        isTeal
                          ? 'bg-[#0876A9] text-white'
                          : 'bg-[#F1F4F4] text-[#294B56]'
                      }`}
                    >
                      {feature.previewTag}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-[17px] font-bold tracking-tight">
                    {feature.title}
                  </h3>
                  <p
                    className={`text-[14px] leading-relaxed ${
                      isTeal || isSlate ? 'text-white/80' : 'text-[#294B56]'
                    }`}
                  >
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
