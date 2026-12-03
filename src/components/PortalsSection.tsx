import React, { useState } from 'react';
import {
  ShieldCheck,
  BookOpen,
  Users,
  GraduationCap,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react';

type PortalId = 'admin' | 'teacher' | 'parent' | 'student';

interface PortalItem {
  id: PortalId;
  number: string;
  name: string;
  tagline: string;
  description: string;
  icon: React.ReactNode;
  highlights: string[];
  metricLabel: string;
  metricValue: string;
}

const PORTALS: PortalItem[] = [
  {
    id: 'admin',
    number: '01',
    name: 'Admin Portal',
    tagline: 'Campus-wide command',
    description:
      'Oversee admissions, daily attendance tallies, fee ledgers, faculty timetables, and campus hardware from one calm desk.',
    icon: <ShieldCheck className="w-5 h-5" />,
    highlights: [
      'Live attendance & RFID sync',
      'Automated fee & ledger tracking',
      'Department & hardware controls',
    ],
    metricLabel: 'Active Campus Sync',
    metricValue: '100% Unified',
  },
  {
    id: 'teacher',
    number: '02',
    name: 'Teacher Portal',
    tagline: 'Classroom clarity',
    description:
      'Take morning attendance in seconds, enter exam marks, review your daily teaching schedule, and send class notices.',
    icon: <BookOpen className="w-5 h-5" />,
    highlights: [
      'One-tap class roll call',
      'Streamlined gradebook entry',
      'Daily timetable & room updates',
    ],
    metricLabel: 'Avg. Roll Call Time',
    metricValue: '< 30 sec',
  },
  {
    id: 'parent',
    number: '03',
    name: 'Parent Portal',
    tagline: 'Transparent updates',
    description:
      'Receive real-time attendance confirmations, download fee receipts, view exam report cards, and track school circulars.',
    icon: <Users className="w-5 h-5" />,
    highlights: [
      'Instant arrival & absence alerts',
      'Digital fee receipts & reminders',
      'Term report cards & circulars',
    ],
    metricLabel: 'Family Visibility',
    metricValue: 'Real-Time',
  },
  {
    id: 'student',
    number: '04',
    name: 'Student Portal',
    tagline: 'Focused learning',
    description:
      'Access daily class timetables, upcoming exam schedules, library book due dates, and published academic results.',
    icon: <GraduationCap className="w-5 h-5" />,
    highlights: [
      'Personal daily class schedule',
      'Exam dates & published grades',
      'Library dues & campus notices',
    ],
    metricLabel: 'Student Desk',
    metricValue: 'Always Current',
  },
];

export const PortalsSection: React.FC = () => {
  const [activePortal, setActivePortal] = useState<PortalId>('admin');

  return (
    <section
      id="portals"
      className="py-24 sm:py-32 px-4 sm:px-8 bg-[#09090B] text-[#F8FAFC] relative overflow-hidden"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(6, 78, 59, 0.32) 0%, rgba(9, 9, 11, 0) 70%)',
      }}
    >
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-[12px] font-semibold uppercase tracking-widest text-[#10B981]">
              Connected Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC]">
              Four dedicated portals.{' '}
              <span className="font-serif-editorial italic font-normal text-[#D9FF43]">
                One unified database.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-white/70 leading-relaxed">
            Every stakeholder gets a purpose-built workspace powered by the same
            live school records.
          </p>
        </div>

        {/* Interactive 4-Portal Expanding Showcase */}
        <div className="flex flex-col lg:flex-row gap-3.5 lg:min-h-[370px]">
          {PORTALS.map((portal) => {
            const isActive = activePortal === portal.id;

            return (
              <div
                key={portal.id}
                role="button"
                tabIndex={0}
                aria-expanded={isActive}
                onClick={() => setActivePortal(portal.id)}
                onMouseEnter={() => setActivePortal(portal.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActivePortal(portal.id);
                  }
                }}
                className={`group relative rounded-2xl border overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer flex flex-col justify-between p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] ${
                  isActive
                    ? 'lg:flex-[2.4] bg-[#064E3B] text-[#F8FAFC] border-[#10B981]/45 shadow-2xl'
                    : 'lg:flex-1 bg-white/[0.04] text-[#F8FAFC] border-white/12 hover:bg-white/[0.08] hover:border-[#10B981]/45'
                }`}
                style={
                  isActive
                    ? {
                        backgroundImage:
                          'radial-gradient(ellipse 90% 60% at 85% 0%, rgba(16, 185, 129, 0.28) 0%, rgba(6, 78, 59, 0) 70%)',
                      }
                    : undefined
                }
              >
                {/* Top Row: Number & Icon */}
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-[#09090B]/45 text-[#D9FF43] border border-[#D9FF43]/25'
                        : 'bg-white/[0.07] text-[#10B981] border border-white/10'
                    }`}
                  >
                    {portal.icon}
                  </div>
                  <span
                    className={`font-serif-editorial italic text-2xl leading-none ${
                      isActive ? 'text-[#D9FF43]' : 'text-white/25'
                    }`}
                  >
                    {portal.number}
                  </span>
                </div>

                {/* Middle / Bottom Content */}
                {isActive ? (
                  <div className="space-y-4 mt-6">
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-[#D9FF43]">
                        {portal.tagline}
                      </div>
                      <h3 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
                        {portal.name}
                      </h3>
                      <p className="text-sm text-white/80 leading-relaxed max-w-md">
                        {portal.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {portal.highlights.map((item) => (
                        <div
                          key={item}
                          className="flex items-center gap-1.5 text-[11px] font-medium text-white/90 bg-[#09090B]/35 border border-white/12 rounded-lg px-2.5 py-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#D9FF43] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 border-t border-white/15 flex items-center justify-between text-xs">
                      <span className="text-white/65">{portal.metricLabel}</span>
                      <span className="font-semibold text-[#D9FF43]">
                        {portal.metricValue}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 mt-6 lg:mt-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#10B981]">
                      {portal.tagline}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-bold tracking-tight text-[#F8FAFC]">
                        {portal.name}
                      </h3>
                      <ArrowUpRight className="w-4 h-4 text-white/45 group-hover:text-[#D9FF43] transition-colors shrink-0" />
                    </div>
                    <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                      {portal.description}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
