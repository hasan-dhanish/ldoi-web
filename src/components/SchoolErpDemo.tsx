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

export const SchoolErpDemo: React.FC<SchoolErpDemoProps> = ({
  activeModule,
  onSelectModule,
}) => {
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);
  const [selectedGrade, setSelectedGrade] = useState<'All' | 'Grade 10-A' | 'Grade 10-B'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [invoices, setInvoices] = useState<FeeInvoice[]>(INITIAL_INVOICES);
  const [feeFilter, setFeeFilter] = useState<'all' | FeeStatus>('all');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [timetableGrade, setTimetableGrade] = useState<'Grade 9' | 'Grade 10' | 'Grade 11'>('Grade 10');
  const [hardwareNodes, setHardwareNodes] = useState<HardwareNode[]>(INITIAL_HARDWARE);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((current) => (current === msg ? null : current));
    }, 2400);
  };

  // Live computed tallies from interactive state (no static fake metrics)
  const attendanceCounts = useMemo(() => {
    const present = students.filter((s) => s.status === 'present').length;
    const late = students.filter((s) => s.status === 'late').length;
    const absent = students.filter((s) => s.status === 'absent').length;
    return { present, late, absent, total: students.length };
  }, [students]);

  const feeSummary = useMemo(() => {
    const collected = invoices
      .filter((i) => i.status === 'paid')
      .reduce((acc, i) => acc + i.amount, 0);
    const outstanding = invoices
      .filter((i) => i.status !== 'paid')
      .reduce((acc, i) => acc + i.amount, 0);
    const overdueCount = invoices.filter((i) => i.status === 'overdue').length;
    return { collected, outstanding, overdueCount };
  }, [invoices]);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchesGrade = selectedGrade === 'All' || s.grade === selectedGrade;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q);
      return matchesGrade && matchesQuery;
    });
  }, [students, selectedGrade, searchQuery]);

  const filteredInvoices = useMemo(() => {
    if (feeFilter === 'all') return invoices;
    return invoices.filter((inv) => inv.status === feeFilter);
  }, [invoices, feeFilter]);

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

  const handleRecordPayment = (invoiceId: string) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === invoiceId ? { ...inv, status: 'paid' } : inv))
    );
    showToast(`Marked ${invoiceId} as paid`);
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
    showToast('Hardware node state updated');
  };

  const sidebarItems: { id: ErpModuleId; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <UserCheck className="w-4 h-4" /> },
    { id: 'fees', label: 'Fee Ledger', icon: <Receipt className="w-4 h-4" /> },
    { id: 'timetable', label: 'Timetable', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'hardware', label: 'Hardware', icon: <Cpu className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full h-full bg-[#F8FAFC] text-slate-900 flex flex-col select-none overflow-hidden text-left">
      {/* macOS App Titlebar */}
      <div className="h-9 bg-slate-100 border-b border-slate-200 px-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#991B1B]/75 inline-block" />
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400/80 inline-block" />
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0F4C5C]/80 inline-block" />
          </div>
          <div className="h-3.5 w-px bg-slate-300 mx-1" />
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-700 truncate">
            <Building2 className="w-3.5 h-3.5 text-[#0F4C5C] shrink-0" />
            <span className="sm:hidden truncate">LDOI School ERP</span>
            <span className="hidden sm:inline truncate">
              LDOI School ERP: Interactive Sample
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {toastMessage && (
            <span className="text-[11px] font-medium text-[#0F4C5C] bg-[#E6F0F2] border border-[#0F4C5C]/20 px-2 py-0.5 rounded-md">
              {toastMessage}
            </span>
          )}
          <span className="hidden sm:inline-block text-[10px] font-medium uppercase tracking-wider text-slate-500 bg-slate-200/70 px-2 py-0.5 rounded-md">
            Term 2 Session
          </span>
        </div>
      </div>

      {/* Main App Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Sidebar */}
        <aside className="w-28 sm:w-44 bg-[#EEF2F6] border-r border-slate-200/90 p-2 sm:p-2.5 flex flex-col justify-between shrink-0">
          <div className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Modules
            </div>
            {sidebarItems.map((item) => {
              const active = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectModule(item.id)}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0F4C5C] text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-200/70 hover:text-[#0F4C5C]'
                  }`}
                >
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Bottom Sidebar Campus Node Status */}
          <div className="bg-white/90 border border-slate-200 rounded-lg p-2.5 space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
              <span>Campus Sync</span>
              <Radio className="w-3.5 h-3.5 text-[#0F4C5C]" />
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              {hardwareNodes.filter((n) => n.online).length} of {hardwareNodes.length} local nodes active
            </p>
          </div>
        </aside>

        {/* Active Module Content */}
        <main className="flex-1 p-3.5 sm:p-4 overflow-y-auto erp-scroll bg-white">
          {activeModule === 'overview' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900 tracking-tight">
                    Principal&apos;s Workspace
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Click any module on the left or test attendance and billing actions below.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectModule('attendance')}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-[#1B6CA8] hover:bg-[#15578A] text-white transition-colors cursor-pointer"
                >
                  <span>Open Attendance</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Live Sample Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-slate-500 text-[11px] font-medium mb-1">
                    <span>Sample Roll Present</span>
                    <UserCheck className="w-3.5 h-3.5 text-[#0F4C5C]" />
                  </div>
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    {attendanceCounts.present} / {attendanceCounts.total}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    {attendanceCounts.late} late, {attendanceCounts.absent} absent
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-slate-500 text-[11px] font-medium mb-1">
                    <span>Sample Fees Cleared</span>
                    <Receipt className="w-3.5 h-3.5 text-[#1B6CA8]" />
                  </div>
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    ₹{feeSummary.collected.toLocaleString('en-IN')}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    ₹{feeSummary.outstanding.toLocaleString('en-IN')} pending
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between text-slate-500 text-[11px] font-medium mb-1">
                    <span>Overdue Notices</span>
                    <AlertCircle className="w-3.5 h-3.5 text-[#991B1B]" />
                  </div>
                  <div className="text-lg font-semibold text-slate-900 tabular-nums">
                    {feeSummary.overdueCount}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">
                    Flagged in Fee Ledger
                  </div>
                </div>
              </div>

              {/* Quick Module Launchers */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/70 space-y-2.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Interactive Workflows
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectModule('attendance')}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1B6CA8] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#E6F0F2] text-[#0F4C5C] flex items-center justify-center">
                        <UserCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[12px] font-semibold text-slate-900">
                          Mark Class Attendance
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Toggle Present, Late, or Absent live
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectModule('fees')}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 hover:border-[#1B6CA8] text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#E8F2FA] text-[#1B6CA8] flex items-center justify-center">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-[12px] font-semibold text-slate-900">
                          Settle Fee Invoices
                        </div>
                        <div className="text-[10px] text-slate-500">
                          Record pending tuition payments
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeModule === 'attendance' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Daily Attendance Register
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Present: {attendanceCounts.present} | Late: {attendanceCounts.late} | Absent: {attendanceCounts.absent}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['All', 'Grade 10-A', 'Grade 10-B'] as const).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setSelectedGrade(grade)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        selectedGrade === grade
                          ? 'bg-[#0F4C5C] text-white'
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
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by student name or roll number..."
                  className="w-full pl-8 pr-3 py-1.5 text-[12px] bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1B6CA8]"
                />
              </div>

              {/* Student List */}
              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/80"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-md bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                        <User className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12px] font-semibold text-slate-900 truncate">
                          {student.name}
                        </div>
                        <div className="text-[10px] text-slate-500 tabular-nums">
                          {student.rollNo} · {student.grade} · {student.checkInTime}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleAttendanceChange(student.id, 'present')}
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'present'
                            ? 'bg-[#0F4C5C] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAttendanceChange(student.id, 'late')}
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'late'
                            ? 'bg-[#1B6CA8] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        Late
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAttendanceChange(student.id, 'absent')}
                        className={`px-2 py-1 rounded-md text-[10px] font-medium transition-colors cursor-pointer ${
                          student.status === 'absent'
                            ? 'bg-[#991B1B] text-white'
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
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Fee &amp; Billing Ledger
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Click Record Payment on any pending or overdue invoice to settle it.
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {(['all', 'paid', 'pending', 'overdue'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setFeeFilter(status)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors cursor-pointer ${
                        feeFilter === status
                          ? 'bg-[#1B6CA8] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {filteredInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="px-3 py-2.5 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50/80"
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
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-[#E6F0F2] text-[#0F4C5C]">
                          <CheckCircle2 className="w-3 h-3" />
                          Paid
                        </span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium ${
                              inv.status === 'overdue'
                                ? 'bg-[#FEE2E2] text-[#991B1B]'
                                : 'bg-[#E8F2FA] text-[#1B6CA8]'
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
                            className="px-2.5 py-1 rounded-md text-[10px] font-medium bg-[#0F4C5C] hover:bg-[#0B3B49] text-white transition-colors cursor-pointer"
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
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    Academic Timetable
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Switch grades to inspect subject allocation and room scheduling.
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  {(['Grade 9', 'Grade 10', 'Grade 11'] as const).map((grade) => (
                    <button
                      key={grade}
                      type="button"
                      onClick={() => setTimetableGrade(grade)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                        timetableGrade === grade
                          ? 'bg-[#0F4C5C] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {grade}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
                {TIMETABLE_BY_GRADE[timetableGrade].map((slot) => (
                  <div
                    key={slot.period}
                    className="px-3 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50/80"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-md bg-[#E8F2FA] text-[#1B6CA8] flex items-center justify-center shrink-0">
                        <BookOpen className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-[12px] font-semibold text-slate-900">
                          {slot.subject}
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
                      <div className="text-[10px] text-slate-500">{slot.room}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'hardware' && (
            <div className="space-y-3">
              <div>
                <h2 className="text-[15px] font-semibold text-slate-900">
                  Campus Hardware Integrations
                </h2>
                <p className="text-[11px] text-slate-500">
                  LDOI connects directly to RFID gates, biometric readers, and campus controllers.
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
                            ? 'bg-[#E6F0F2] text-[#0F4C5C]'
                            : 'bg-[#FEE2E2] text-[#991B1B]'
                        }`}
                      >
                        {node.online ? (
                          <Wifi className="w-3 h-3" />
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
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-white border border-slate-300 hover:border-[#1B6CA8] text-[#1B6CA8] transition-colors cursor-pointer"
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
