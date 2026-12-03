import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Shield,
  BookOpenCheck,
  Users,
  GraduationCap,
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarDays,
  Receipt,
  UserCheck,
  Cpu,
} from 'lucide-react';

type PortalId = 'admin' | 'teacher' | 'parent' | 'student';

const PORTALS: {
  id: PortalId;
  name: string;
  tagline: string;
  description: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'admin',
    name: 'Administrator Portal',
    tagline: 'Campus-wide command',
    description:
      'Oversee admissions, daily attendance tallies, fee ledgers, faculty timetables, and campus hardware from one central desk.',
    icon: <Shield className="w-4 h-4" />,
  },
  {
    id: 'teacher',
    name: 'Teacher Portal',
    tagline: 'Classroom clarity',
    description:
      'Take morning attendance in seconds, enter exam marks, review your daily teaching timetable, and send class notices.',
    icon: <BookOpenCheck className="w-4 h-4" />,
  },
  {
    id: 'parent',
    name: 'Parent Portal',
    tagline: 'Transparent updates',
    description:
      'Receive real-time attendance confirmations, download fee receipts, view exam report cards, and track school circulars.',
    icon: <Users className="w-4 h-4" />,
  },
  {
    id: 'student',
    name: 'Student Portal',
    tagline: 'Focused learning',
    description:
      'Access today’s class timetable, upcoming exam schedules, library book due dates, and published academic results.',
    icon: <GraduationCap className="w-4 h-4" />,
  },
];

export const PortalsSection: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activePortal, setActivePortal] = useState<PortalId>('admin');

  const currentPortal =
    PORTALS.find((p) => p.id === activePortal) ?? PORTALS[0];

  return (
    <section
      id="portals"
      className="py-24 sm:py-32 px-4 sm:px-8 bg-[#F8F9F8] text-[#092A2A]"
    >
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="text-[12px] font-semibold uppercase tracking-widest text-[#0876A9]">
              Connected Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#092A2A]">
              Four dedicated portals.{' '}
              <span className="font-serif-editorial italic font-normal text-[#294B56]">
                One unified database.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm sm:text-base text-[#294B56] leading-relaxed">
            Select a role below to preview how each stakeholder experiences the
            LDOI School ERP.
          </p>
        </div>

        {/* Portal Selector Tabs */}
        <div
          role="tablist"
          aria-label="School ERP Portals"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          {PORTALS.map((portal) => {
            const active = activePortal === portal.id;
            return (
              <button
                key={portal.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActivePortal(portal.id)}
                className={`p-4 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-[#092A2A] text-white border-[#092A2A] shadow-lg'
                    : 'bg-white text-[#092A2A] border-[#294B56]/15 hover:border-[#0876A9]/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                      active
                        ? 'bg-[#0876A9] text-white'
                        : 'bg-[#F1F4F4] text-[#0876A9]'
                    }`}
                  >
                    {portal.icon}
                  </div>
                  <span
                    className={`text-[11px] font-medium ${
                      active ? 'text-[#2DD4BF]' : 'text-[#294B56]'
                    }`}
                  >
                    {portal.tagline}
                  </span>
                </div>
                <div className="text-[15px] font-bold">{portal.name}</div>
                <p
                  className={`text-[12px] mt-1 leading-snug ${
                    active ? 'text-white/75' : 'text-[#294B56]'
                  }`}
                >
                  {portal.description}
                </p>
              </button>
            );
          })}
        </div>

        {/* Portal Preview Frame (Static HTML/CSS role mockups, separate from Section 2 Interactive ERP) */}
        <motion.div
          key={activePortal}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-[#294B56]/20 bg-white shadow-xl overflow-hidden"
        >
          {/* Portal Header Bar */}
          <div className="px-5 py-3.5 bg-[#092A2A] text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#2DD4BF]" />
              <span className="text-sm font-semibold">
                {currentPortal.name}
              </span>
            </div>
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-md bg-white/10 text-white/90">
              {currentPortal.tagline}
            </span>
          </div>

          {/* Administrator Portal Mockup */}
          {activePortal === 'admin' && (
            <div className="p-6 sm:p-8 bg-[#F8F9F8] grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#092A2A]">
                      Campus Operations Summary
                    </h3>
                    <p className="text-xs text-[#294B56]">
                      Oakridge Academy · Term 2 Administration Desk
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#CCFBF1] text-[#092A2A]">
                    All Systems Active
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-lg bg-[#F1F4F4] space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#294B56]">
                      <UserCheck className="w-3.5 h-3.5 text-[#0876A9]" />
                      <span>Daily Roll</span>
                    </div>
                    <div className="text-lg font-bold text-[#092A2A] tabular-nums">
                      96.4%
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F1F4F4] space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#294B56]">
                      <Receipt className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span>Fee Invoices</span>
                    </div>
                    <div className="text-lg font-bold text-[#092A2A] tabular-nums">
                      94.2% Cleared
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#F1F4F4] space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-[#294B56]">
                      <Cpu className="w-3.5 h-3.5 text-[#092A2A]" />
                      <span>Gate Hardware</span>
                    </div>
                    <div className="text-lg font-bold text-[#092A2A] tabular-nums">
                      RFID Synced
                    </div>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-3">
                <h3 className="text-base font-bold text-[#092A2A]">
                  Pending Approvals
                </h3>
                <div className="p-3.5 rounded-lg bg-[#F1F4F4] flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[#092A2A]">
                      New Admissions Batch (Grade 6)
                    </div>
                    <div className="text-xs text-[#294B56]">
                      14 student dossiers ready for review
                    </div>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
                </div>
                <div className="p-3.5 rounded-lg bg-[#A90000]/8 border border-[#A90000]/20 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold text-[#092A2A]">
                      Fee Reminder Dispatch
                    </div>
                    <div className="text-xs text-[#A90000]">
                      Scheduled for Term 2 overdue accounts
                    </div>
                  </div>
                  <AlertCircle className="w-4 h-4 text-[#A90000]" />
                </div>
              </div>
            </div>
          )}

          {/* Teacher Portal Mockup */}
          {activePortal === 'teacher' && (
            <div className="p-6 sm:p-8 bg-[#F8F9F8] grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#092A2A]">
                      Today&apos;s Classes — Faculty Desk
                    </h3>
                    <p className="text-xs text-[#294B56]">
                      P. Deshmukh · Senior Mathematics Department
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-[#0876A9]/10 text-[#0876A9]">
                    3 Sessions Today
                  </span>
                </div>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                  {[
                    {
                      cls: 'Grade 9-A',
                      topic: 'Linear Equations',
                      time: '08:15 AM',
                      room: 'Room 201',
                      done: true,
                    },
                    {
                      cls: 'Grade 10-A',
                      topic: 'Quadratic Functions',
                      time: '09:30 AM',
                      room: 'Room 302',
                      done: false,
                    },
                    {
                      cls: 'Grade 11-B',
                      topic: 'Differential Calculus',
                      time: '11:15 AM',
                      room: 'Room 401',
                      done: false,
                    },
                  ].map((item) => (
                    <div
                      key={item.cls}
                      className="px-4 py-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#092A2A]">
                          {item.cls} · {item.topic}
                        </div>
                        <div className="text-xs text-[#294B56]">
                          {item.time} · {item.room}
                        </div>
                      </div>
                      <span
                        className={`text-xs font-medium px-2.5 py-1 rounded-md ${
                          item.done
                            ? 'bg-[#092A2A]/10 text-[#092A2A]'
                            : 'bg-[#0876A9] text-white'
                        }`}
                      >
                        {item.done ? 'Roll Marked' : 'Take Roll'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-4">
                <h3 className="text-base font-bold text-[#092A2A]">
                  Pending Gradebook Entries
                </h3>
                <div className="space-y-3">
                  <div className="p-3.5 rounded-lg bg-[#F1F4F4] flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[#092A2A]">
                        Mid-Term Algebra Quiz
                      </div>
                      <div className="text-xs text-[#294B56]">
                        Grade 10-A · 28 of 32 graded
                      </div>
                    </div>
                    <Clock className="w-4 h-4 text-[#0876A9]" />
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#A90000]/8 border border-[#A90000]/20 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-semibold text-[#092A2A]">
                        Term 2 Submission Deadline
                      </div>
                      <div className="text-xs text-[#A90000]">
                        Due Friday 4:00 PM
                      </div>
                    </div>
                    <AlertCircle className="w-4 h-4 text-[#A90000]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Parent Portal Mockup */}
          {activePortal === 'parent' && (
            <div className="p-6 sm:p-8 bg-[#F8F9F8] grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#294B56]">
                    Morning Check-In
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#0876A9]" />
                </div>
                <div className="text-lg font-bold text-[#092A2A]">
                  Aarav Mehta — Present
                </div>
                <p className="text-xs text-[#294B56]">
                  Checked in at North Campus Gate at 08:04 AM via RFID card.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#294B56]">
                    Fee &amp; Receipts
                  </span>
                  <Receipt className="w-4 h-4 text-[#092A2A]" />
                </div>
                <div className="text-lg font-bold text-[#092A2A]">
                  Term 2 Tuition — Paid
                </div>
                <p className="text-xs text-[#294B56]">
                  Invoice #INV-4021 settled. Digital receipt available for
                  download.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#294B56]">
                    School Circular
                  </span>
                  <CalendarDays className="w-4 h-4 text-[#0876A9]" />
                </div>
                <div className="text-lg font-bold text-[#092A2A]">
                  Parent-Teacher Conference
                </div>
                <p className="text-xs text-[#294B56]">
                  Scheduled for Dec 14, 10:00 AM in Academic Block A.
                </p>
              </div>
            </div>
          )}

          {/* Student Portal Mockup */}
          {activePortal === 'student' && (
            <div className="p-6 sm:p-8 bg-[#F8F9F8] grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-4">
                <h3 className="text-base font-bold text-[#092A2A]">
                  Today&apos;s Timetable — Grade 10-A
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      period: '08:15 - 09:00',
                      subject: 'Applied Mathematics',
                      room: 'Room 302',
                    },
                    {
                      period: '09:05 - 09:50',
                      subject: 'Chemistry Lab',
                      room: 'Lab 01',
                    },
                    {
                      period: '10:05 - 10:50',
                      subject: 'History & Civics',
                      room: 'Room 305',
                    },
                    {
                      period: '10:55 - 11:40',
                      subject: 'Biology',
                      room: 'Bio Lab',
                    },
                  ].map((slot) => (
                    <div
                      key={slot.period}
                      className="p-3.5 rounded-lg bg-[#F1F4F4] border border-[#294B56]/10"
                    >
                      <div className="text-[11px] font-semibold text-[#0876A9]">
                        {slot.period}
                      </div>
                      <div className="text-sm font-bold text-[#092A2A] mt-0.5">
                        {slot.subject}
                      </div>
                      <div className="text-xs text-[#294B56]">{slot.room}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white rounded-xl border border-[#294B56]/15 p-5 space-y-3">
                <h3 className="text-base font-bold text-[#092A2A]">
                  Upcoming Assessments &amp; Library
                </h3>
                <div className="p-3.5 rounded-lg bg-[#F1F4F4] space-y-1">
                  <div className="text-sm font-semibold text-[#092A2A]">
                    Physics Practical Evaluation
                  </div>
                  <div className="text-xs text-[#294B56]">
                    Dec 09 · Lab 02 · Syllabus Chapters 4 to 6
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[#F1F4F4] space-y-1">
                  <div className="text-sm font-semibold text-[#092A2A]">
                    Library Return Reminder
                  </div>
                  <div className="text-xs text-[#294B56]">
                    “Fundamentals of Optics” due Dec 07
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
};
