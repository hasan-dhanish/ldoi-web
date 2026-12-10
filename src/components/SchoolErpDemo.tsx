import React, { useMemo, useState } from 'react';
import {
  LayoutGrid,
  UserCheck,
  Receipt,
  CalendarDays,
  Cpu,
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Radio,
  Wifi,
  WifiOff,
  RefreshCw,
  BookOpen,
  Building2,
  ChevronRight,
  Award,
  TrendingUp,
  CreditCard,
  Bell,
  CheckCheck,
} from 'lucide-react';
import {
  INITIAL_STUDENTS,
  INITIAL_INVOICES,
  INITIAL_HARDWARE,
  TIMETABLE_BY_GRADE,
  type ErpModuleId,
  type AttendanceStatus,
  type StudentRecord,
  type FeeInvoice,
  type FeeStatus,
  type HardwareNode,
} from '../types/erp';

interface SchoolErpDemoProps {
  activeModule: ErpModuleId;
  onSelectModule: (moduleId: ErpModuleId) => void;
}

const ERP_ATTENDANCE_BARS = [42, 76, 58, 88, 64, 94, 52, 82, 71, 91, 67, 96];

export const SchoolErpDemo: React.FC<SchoolErpDemoProps> = ({
  activeModule,
  onSelectModule,
}) => {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [selectedGrade, setSelectedGrade] = useState<
    'All' | 'Grade 10-A' | 'Grade 10-B'
  >('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [invoices, setInvoices] = useState<FeeInvoice[]>(INITIAL_INVOICES);
  const [feeFilter, setFeeFilter] = useState<'all' | FeeStatus>('all');
  const [feeSearch, setFeeSearch] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [timetableGrade, setTimetableGrade] = useState<
    'Grade 9' | 'Grade 10' | 'Grade 11'
  >('Grade 10');
  const [timetableDay, setTimetableDay] = useState<
    'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'
  >('Thu');
  const [hardwareNodes, setHardwareNodes] =
    useState<HardwareNode[]>(INITIAL_HARDWARE);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2400);
  };

  // Live computed tallies from interactive state
  const attendanceCounts = useMemo(() => {
    const present = students.filter((s) => s.status === 'present').length;
    const late = students.filter((s) => s.status === 'late').length;
    const absent = students.filter((s) => s.status === 'absent').length;
    const rate =
      students.length > 0
        ? (((present + late) / students.length) * 100).toFixed(1)
        : '0.0';
    return { present, late, absent, total: students.length, rate };
  }, [students]);

  const feeSummary = useMemo(() => {
    const collected = invoices
      .filter((i) => i.status === 'paid')
      .reduce((acc, i) => acc + i.amount, 0);
    const total = invoices.reduce((acc, i) => acc + i.amount, 0);
    const outstanding = total - collected;
    const overdueCount = invoices.filter((i) => i.status === 'overdue').length;
    const collectionPct =
      total > 0 ? ((collected / total) * 100).toFixed(1) : '0.0';
    return { collected, outstanding, total, overdueCount, collectionPct };
  }, [invoices]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesGrade =
        selectedGrade === 'All' || s.grade === selectedGrade;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.guardian.toLowerCase().includes(q);
      return matchesGrade && matchesQuery;
    });
  }, [students, selectedGrade, searchQuery]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      const matchesStatus = feeFilter === 'all' || inv.status === feeFilter;
      const q = feeSearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        inv.studentName.toLowerCase().includes(q) ||
        inv.id.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [invoices, feeFilter, feeSearch]);

  const handleAttendanceChange = (id: string, nextStatus: AttendanceStatus) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === id
          ? {
              ...student,
              status: nextStatus,
              checkInTime:
                nextStatus === 'absent'
                  ? 'Not checked in'
                  : nextStatus === 'late'
                  ? '08:25 AM'
                  : '08:05 AM',
            }
          : student
      )
    );
    showToast('Attendance register updated');
  };

  const handleMarkAllPresent = () => {
    setStudents((prev) =>
      prev.map((s) =>
        selectedGrade === 'All' || s.grade === selectedGrade
          ? { ...s, status: 'present', checkInTime: '08:02 AM' }
          : s
      )
    );
    showToast(
      selectedGrade === 'All'
        ? 'All students marked Present'
        : `${selectedGrade} marked Present`
    );
  };

  const handleRecordPayment = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId ? { ...inv, status: 'paid' } : inv
      )
    );
    showToast(`Marked ${invoiceId} as Paid`);
  };

  const handleToggleHardware = (nodeId: string) => {
    setHardwareNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              online: !node.online,
              lastSync: !node.online ? 'Just now' : 'Paused',
            }
          : node
      )
    );
    showToast('Hardware node updated');
  };

  const sidebarItems: {
    id: ErpModuleId;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutGrid className="w-4 h-4" />,
    },
    {
      id: 'attendance',
      label: 'Attendance',
      icon: <UserCheck className="w-4 h-4" />,
      badge: `${attendanceCounts.present}/${attendanceCounts.total}`,
    },
    {
      id: 'fees',
      label: 'Fee Ledger',
      icon: <Receipt className="w-4 h-4" />,
      badge:
        feeSummary.overdueCount > 0 ? `${feeSummary.overdueCount}` : undefined,
    },
    {
      id: 'timetable',
      label: 'Timetable',
      icon: <CalendarDays className="w-4 h-4" />,
    },
    {
      id: 'hardware',
      label: 'Hardware',
      icon: <Cpu className="w-4 h-4" />,
    },
  ];

  return (
    <div className="w-full h-full bg-[#F8FAFC] text-slate-900 flex flex-col select-none overflow-hidden text-left">
      {/* Window Titlebar */}
      <div className="h-10 bg-white border-b border-slate-200/80 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-6 h-6 rounded-lg bg-[#064E3B]/10 text-[#064E3B] flex items-center justify-center shrink-0">
            <Building2 className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0 truncate">
            <span className="text-[12px] font-bold text-[#18181B] tracking-tight">
              Elldo School ERP
            </span>
            <span className="hidden sm:inline text-[11px] font-medium text-slate-400">
              · Oakridge Academy
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {toastMessage && (
            <span className="text-[11px] font-medium text-[#064E3B] bg-[#10B981]/12 border border-[#10B981]/25 px-2.5 py-0.5 rounded-md">
              {toastMessage}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#064E3B] bg-[#10B981]/10 border border-[#10B981]/20 px-2.5 py-1 rounded-md">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
            Term 2 · Live
          </span>
        </div>
      </div>

      {/* Main App Workspace */}
      <div className="flex-1 flex flex-col sm:flex-row min-h-0">
        {/* Sidebar (horizontal tab bar on mobile, vertical sidebar on sm+) */}
        <aside className="w-full sm:w-48 bg-[#F1F5F9]/85 border-b sm:border-b-0 sm:border-r border-slate-200/80 p-2 sm:p-3 flex flex-row sm:flex-col justify-between shrink-0 overflow-x-auto sm:overflow-visible erp-scroll">
          <div className="flex flex-row sm:flex-col gap-1 sm:gap-0 sm:space-y-1 shrink-0">
            <div className="hidden sm:block px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Workspace
            </div>
            {sidebarItems.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  className={`w-auto sm:w-full shrink-0 whitespace-nowrap flex items-center justify-between gap-1.5 px-2.5 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-[12px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-[#064E3B] text-white shadow-sm'
                      : 'text-slate-600 hover:bg-white hover:text-[#18181B]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <span className={active ? 'text-[#D9FF43] shrink-0' : 'shrink-0'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`hidden sm:inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded-md tabular-nums ${
                        active
                          ? 'bg-white/15 text-[#D9FF43]'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Sidebar Campus Node Status */}
          <div className="hidden sm:block bg-white border border-slate-200/90 rounded-xl p-2.5 space-y-1.5 shadow-2xs">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#18181B]">
              <span className="truncate">Campus Sync</span>
              <Radio className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
            </div>
            <div className="h-1 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                style={{
                  width: `${(hardwareNodes.filter((n) => n.online).length / hardwareNodes.length) * 100}%`,
                }}
              />
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              {hardwareNodes.filter((n) => n.online).length}/{hardwareNodes.length}{' '}
              nodes active
            </p>
          </div>
        </aside>

        {/* Active Module Content (non-scrollable so page scroll never traps inside tablet) */}
        <main className="flex-1 p-3 sm:p-4 overflow-hidden bg-[#F8FAFC]">
          {activeModule === 'overview' && (
            <div className="space-y-3">
              {/* Top Greeting & Quick Action */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[16px] font-bold text-[#18181B] tracking-tight">
                    Principal&apos;s Command Desk
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Live metrics synced across Attendance, Fee Ledger, and
                    Hardware.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectModule('attendance')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-[#064E3B] hover:bg-[#053E2F] text-white shadow-xs transition-colors cursor-pointer"
                  >
                    <span>Take Roll</span>
                    <ChevronRight className="w-3.5 h-3.5 text-[#D9FF43]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectModule('fees')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-white border border-slate-200 hover:border-[#10B981]/50 text-[#18181B] shadow-2xs transition-colors cursor-pointer"
                  >
                    <span>Fee Ledger</span>
                  </button>
                </div>
              </div>

              {/* 4 Phase Cards Echoing the Hero Page */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                {/* Card 1: Cumulative Grade */}
                <div
                  className="rounded-xl p-3.5 text-white border border-white/10 flex flex-col justify-between gap-2.5 shadow-md"
                  style={{
                    background: 'linear-gradient(145deg, #0E1F1A 0%, #064E3B 100%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/85 truncate">
                      <Award className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span className="truncate">Cumulative Grade</span>
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold tabular-nums">8.84</span>
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#D9FF43]">
                      <TrendingUp className="w-3 h-3" />
                      +0.42
                    </span>
                  </div>
                  <svg viewBox="0 0 180 28" className="w-full h-6" aria-hidden="true">
                    <path
                      d="M0 24 C28 22, 48 16, 75 18 C104 20, 125 10, 150 8 C164 7, 172 5, 180 3"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="180" cy="3" r="2.5" fill="#D9FF43" />
                  </svg>
                </div>

                {/* Card 2: Today's Attendance (Live) */}
                <button
                  type="button"
                  onClick={() => onSelectModule('attendance')}
                  className="rounded-xl p-3.5 text-white border border-white/10 hover:border-[#10B981]/50 flex flex-col justify-between gap-2.5 shadow-md text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    background: 'linear-gradient(145deg, #0E1F1A 0%, #064E3B 100%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/85">
                      <UserCheck className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span>Today&apos;s Attendance</span>
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 w-full">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold tabular-nums">
                        {attendanceCounts.rate}%
                      </span>
                      <span className="text-[10px] text-white/65">
                        {attendanceCounts.absent} absent
                      </span>
                    </div>
                    <span className="text-[9px] text-[#D9FF43] bg-white/10 px-1.5 py-0.5 rounded font-semibold shrink-0 tabular-nums">
                      {attendanceCounts.present}/{attendanceCounts.total}
                    </span>
                  </div>
                  <div className="h-6 flex items-end justify-between gap-1" aria-hidden="true">
                    {ERP_ATTENDANCE_BARS.map((height, i) => (
                      <div
                        key={i}
                        className="w-1.5 rounded-t-sm"
                        style={{
                          height: `${height}%`,
                          background:
                            i === ERP_ATTENDANCE_BARS.length - 1
                              ? '#D9FF43'
                              : i % 3 === 0
                              ? 'rgba(16, 185, 129, 0.7)'
                              : 'rgba(255, 255, 255, 0.32)',
                        }}
                      />
                    ))}
                  </div>
                </button>

                {/* Card 3: Fee Collection (Live) */}
                <button
                  type="button"
                  onClick={() => onSelectModule('fees')}
                  className="rounded-xl p-3.5 text-white border border-white/10 hover:border-[#10B981]/50 flex flex-col justify-between gap-2.5 shadow-md text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    background: 'linear-gradient(145deg, #0E1F1A 0%, #064E3B 100%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/85 truncate">
                      <CreditCard className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span className="truncate">Fee Collection</span>
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold tabular-nums">
                      {feeSummary.collectionPct}%
                    </span>
                    <span className="text-[10px] text-[#10B981] font-semibold">
                      ₹{feeSummary.collected.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                      <div
                        className="h-full bg-[#10B981] rounded-full transition-all duration-300"
                        style={{ width: `${feeSummary.collectionPct}%` }}
                      />
                    </div>
                    <div className="text-[9px] text-white/65">
                      {feeSummary.overdueCount} overdue notice(s)
                    </div>
                  </div>
                </button>

                {/* Card 4: Active Classes */}
                <button
                  type="button"
                  onClick={() => onSelectModule('timetable')}
                  className="rounded-xl p-3.5 text-white border border-white/10 hover:border-[#10B981]/50 flex flex-col justify-between gap-2.5 shadow-md text-left transition-all hover:-translate-y-0.5 cursor-pointer"
                  style={{
                    background: 'linear-gradient(145deg, #0E1F1A 0%, #064E3B 100%)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/85 truncate">
                      <Clock className="w-3.5 h-3.5 text-[#10B981] shrink-0" />
                      <span className="truncate">Active Classes</span>
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-xl font-bold tabular-nums">38/38</span>
                    <span className="text-[10px] text-white/65">Rooms</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {['08:15', '09:05', '10:05'].map((time, idx) => (
                      <div
                        key={time}
                        className={`py-0.5 rounded-md text-center text-[9px] font-medium tabular-nums border ${
                          idx === 1
                            ? 'bg-[#10B981]/25 border-[#10B981]/50 text-[#D9FF43]'
                            : 'bg-white/10 border-white/10 text-white/75'
                        }`}
                      >
                        {time}
                      </div>
                    ))}
                  </div>
                </button>
              </div>

              {/* Lower Split: Campus Feed & Actionable Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                <div className="lg:col-span-7 border border-slate-200/90 rounded-xl p-3.5 bg-white shadow-2xs space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Live Campus Feed
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] text-[#064E3B] font-semibold bg-[#10B981]/10 px-2 py-0.5 rounded">
                      Synced with RFID &amp; Faculty
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-lg border border-slate-100">
                    <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-[#10B981]/10 text-[#064E3B] flex items-center justify-center shrink-0">
                          <Bell className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium text-slate-800">
                          Main Gate RFID Turnstile synced morning arrivals
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                        08:10 AM
                      </span>
                    </div>
                    <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-[#10B981]/10 text-[#064E3B] flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium text-slate-800">
                          Grade 10-A Chemistry Lab moved to Lab 01
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                        08:45 AM
                      </span>
                    </div>
                    <div className="px-3 py-2.5 flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-md bg-[#A90000]/10 text-[#A90000] flex items-center justify-center shrink-0">
                          <AlertCircle className="w-3.5 h-3.5" />
                        </span>
                        <span className="font-medium text-slate-800">
                          {feeSummary.overdueCount > 0
                            ? `${feeSummary.overdueCount} tuition invoice(s) marked overdue`
                            : 'All Term 2 overdue notices cleared'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectModule('fees')}
                        className="text-[10px] font-semibold text-[#064E3B] hover:underline cursor-pointer shrink-0"
                      >
                        Review →
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 border border-slate-200/90 rounded-xl p-3.5 bg-white shadow-2xs flex flex-col justify-between gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Next Bell Period
                    </span>
                    <span className="text-[10px] font-semibold text-[#064E3B] bg-[#10B981]/12 px-2 py-0.5 rounded">
                      In Session
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#F8FAFC] border border-slate-200/80 space-y-1">
                    <div className="text-[13px] font-bold text-[#18181B] tabular-nums">
                      Period 2 · 09:05 – 09:50
                    </div>
                    <div className="text-[11px] text-slate-600">
                      Grade 10 Chemistry · M. Rao (Lab 01)
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectModule('timetable')}
                    className="w-full py-2 rounded-lg text-[11px] font-semibold bg-[#F8FAFC] border border-slate-200 hover:border-[#064E3B] hover:bg-[#064E3B] hover:text-white text-[#18181B] transition-colors cursor-pointer"
                  >
                    View Full Timetable
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeModule === 'attendance' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-bold text-[#09090B]">
                    Daily Attendance Register
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Present: {attendanceCounts.present} · Late:{' '}
                    {attendanceCounts.late} · Absent: {attendanceCounts.absent}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleMarkAllPresent}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#10B981] hover:bg-[#059669] text-white transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark All Present</span>
                  </button>
                  {(['All', 'Grade 10-A', 'Grade 10-B'] as const).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedGrade === grade
                          ? 'bg-[#09090B] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="erp-attendance-search"
                  name="attendanceSearch"
                  aria-label="Search attendance by student, roll number, or guardian"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by student, roll number, or guardian..."
                  className="w-full pl-8 pr-3 py-1.5 text-[12px] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#10B981]"
                />
              </div>

              {/* Student List */}
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {filteredStudents.slice(0, 5).map((student) => (
                  <div
                    key={student.id}
                    className="px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-slate-900 truncate">
                          {student.name}
                        </div>
                        <div className="text-[10px] text-slate-500 tabular-nums truncate">
                          {student.rollNo} · {student.grade} · Guardian:{' '}
                          {student.guardian} · {student.checkInTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleAttendanceChange(student.id, 'present')
                        }
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'present'
                            ? 'bg-[#09090B] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAttendanceChange(student.id, 'late')
                        }
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'late'
                            ? 'bg-[#10B981] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Late
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAttendanceChange(student.id, 'absent')
                        }
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'absent'
                            ? 'bg-[#A90000] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'fees' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-bold text-[#09090B]">
                    Fee &amp; Billing Ledger
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Collected: ₹{feeSummary.collected.toLocaleString('en-IN')} ·
                    Outstanding: ₹
                    {feeSummary.outstanding.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {(['all', 'paid', 'pending', 'overdue'] as const).map(
                    (status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setFeeFilter(status)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                          feeFilter === status
                            ? 'bg-[#09090B] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {status}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  id="erp-fee-search"
                  name="feeSearch"
                  aria-label="Search invoices by ID or student name"
                  type="text"
                  value={feeSearch}
                  onChange={(e) => setFeeSearch(e.target.value)}
                  placeholder="Search invoice ID or student name..."
                  className="w-full pl-8 pr-3 py-1.5 text-[12px] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {filteredInvoices.slice(0, 5).map((inv) => (
                  <div
                    key={inv.id}
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/80"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-semibold text-slate-900">
                          {inv.studentName}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded-sm">
                          {inv.id}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {inv.grade} · {inv.term} · Due {inv.dueDate}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <span className="text-[12px] font-semibold text-slate-900 tabular-nums">
                        ₹{inv.amount.toLocaleString('en-IN')}
                      </span>

                      {inv.status === 'paid' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-[#E2E8F0] text-[#09090B]">
                          <CheckCircle2 className="w-3 h-3 text-[#10B981]" />
                          Paid
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium ${
                              inv.status === 'overdue'
                                ? 'bg-[#FEE2E2] text-[#A90000]'
                                : 'bg-[#E2E8F0] text-[#10B981]'
                            }`}
                          >
                            {inv.status === 'overdue' ? (
                              <AlertCircle className="w-3 h-3" />
                            ) : (
                              <Clock className="w-3 h-3" />
                            )}
                            {inv.status === 'overdue' ? 'Overdue' : 'Pending'}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRecordPayment(inv.id)}
                            className="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-[#09090B] hover:bg-[#10B981] text-white transition-colors cursor-pointer"
                          >
                            Record Payment
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'timetable' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-bold text-[#09090B]">
                    Academic Timetable
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {timetableGrade} · {timetableDay} Schedule
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md">
                    {(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'] as const).map(
                      (day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setTimetableDay(day)}
                          className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-colors cursor-pointer ${
                            timetableDay === day
                              ? 'bg-white text-[#09090B] shadow-2xs'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {day}
                        </button>
                      )
                    )}
                  </div>

                  {(['Grade 9', 'Grade 10', 'Grade 11'] as const).map(
                    (grade) => (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => setTimetableGrade(grade)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                          timetableGrade === grade
                            ? 'bg-[#09090B] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {grade}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {TIMETABLE_BY_GRADE[timetableGrade].map((slot, idx) => (
                  <div
                    key={slot.period}
                    className={`px-3 py-2.5 flex items-center justify-between gap-3 ${
                      idx === 1 ? 'bg-[#E2E8F0]/35' : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                          idx === 1
                            ? 'bg-[#09090B] text-[#10B981]'
                            : 'bg-[#E2E8F0] text-[#10B981]'
                        }`}
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-semibold text-slate-900">
                            {slot.subject}
                          </span>
                          {idx === 1 && (
                            <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm bg-[#10B981] text-white">
                              In Session
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {slot.period} · {slot.time}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[11px] font-medium text-slate-800">
                        {slot.teacher}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {slot.room}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'hardware' && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[15px] font-bold text-[#09090B]">
                  Campus Hardware Integrations
                </h2>
                <p className="text-[11px] text-slate-500">
                  Elldo Tech connects directly to RFID gates, biometric readers, and
                  campus controllers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hardwareNodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[12px] font-semibold text-slate-900">
                          {node.name}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {node.location} · {node.protocol}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${
                          node.online
                            ? 'bg-[#E2E8F0] text-[#09090B]'
                            : 'bg-[#FEE2E2] text-[#A90000]'
                        }`}
                      >
                        {node.online ? (
                          <Wifi className="w-3 h-3 text-[#10B981]" />
                        ) : (
                          <WifiOff className="w-3 h-3" />
                        )}
                        {node.online ? 'Online' : 'Offline'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/80">
                      <span className="text-[10px] text-slate-500">
                        Sync: {node.lastSync}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleToggleHardware(node.id)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-white border border-slate-300 hover:border-[#10B981] text-[#10B981] transition-colors cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>{node.online ? 'Pause Node' : 'Reconnect'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
