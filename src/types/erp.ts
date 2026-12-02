export type ErpModuleId = 'overview' | 'attendance' | 'fees' | 'timetable' | 'hardware';

export type AttendanceStatus = 'present' | 'late' | 'absent';

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  grade: 'Grade 10-A' | 'Grade 10-B';
  guardian: string;
  status: AttendanceStatus;
  checkInTime: string;
}

export type FeeStatus = 'paid' | 'pending' | 'overdue';

export interface FeeInvoice {
  id: string;
  studentName: string;
  grade: string;
  term: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
}

export interface TimetableSlot {
  period: string;
  time: string;
  subject: string;
  teacher: string;
  room: string;
}

export interface HardwareNode {
  id: string;
  name: string;
  location: string;
  protocol: string;
  online: boolean;
  lastSync: string;
}

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 'stu-1',
    rollNo: '10A-01',
    name: 'Aarav Mehta',
    grade: 'Grade 10-A',
    guardian: 'Rajesh Mehta',
    status: 'present',
    checkInTime: '08:04 AM',
  },
  {
    id: 'stu-2',
    rollNo: '10A-02',
    name: 'Sana Khan',
    grade: 'Grade 10-A',
    guardian: 'Farida Khan',
    status: 'present',
    checkInTime: '08:07 AM',
  },
  {
    id: 'stu-3',
    rollNo: '10A-03',
    name: 'Rohan Nair',
    grade: 'Grade 10-A',
    guardian: 'Suresh Nair',
    status: 'late',
    checkInTime: '08:26 AM',
  },
  {
    id: 'stu-4',
    rollNo: '10A-04',
    name: 'Diya Sharma',
    grade: 'Grade 10-A',
    guardian: 'Neha Sharma',
    status: 'present',
    checkInTime: '08:01 AM',
  },
  {
    id: 'stu-5',
    rollNo: '10A-05',
    name: 'Kabir Verma',
    grade: 'Grade 10-A',
    guardian: 'Vikram Verma',
    status: 'absent',
    checkInTime: 'Not checked in',
  },
  {
    id: 'stu-6',
    rollNo: '10B-01',
    name: 'Meera Iyer',
    grade: 'Grade 10-B',
    guardian: 'Anand Iyer',
    status: 'present',
    checkInTime: '08:03 AM',
  },
  {
    id: 'stu-7',
    rollNo: '10B-02',
    name: 'Zainab Ali',
    grade: 'Grade 10-B',
    guardian: 'Imran Ali',
    status: 'present',
    checkInTime: '08:09 AM',
  },
  {
    id: 'stu-8',
    rollNo: '10B-03',
    name: 'Arjun Patel',
    grade: 'Grade 10-B',
    guardian: 'Kiran Patel',
    status: 'absent',
    checkInTime: 'Not checked in',
  },
];

export const INITIAL_INVOICES: FeeInvoice[] = [
  {
    id: 'INV-4021',
    studentName: 'Aarav Mehta',
    grade: 'Grade 10-A',
    term: 'Term 2 Tuition',
    amount: 18500,
    dueDate: 'Dec 10, 2026',
    status: 'paid',
  },
  {
    id: 'INV-4022',
    studentName: 'Rohan Nair',
    grade: 'Grade 10-A',
    term: 'Term 2 Tuition & Lab',
    amount: 21000,
    dueDate: 'Dec 15, 2026',
    status: 'pending',
  },
  {
    id: 'INV-4023',
    studentName: 'Kabir Verma',
    grade: 'Grade 10-A',
    term: 'Term 2 Tuition',
    amount: 18500,
    dueDate: 'Nov 28, 2026',
    status: 'overdue',
  },
  {
    id: 'INV-4024',
    studentName: 'Meera Iyer',
    grade: 'Grade 10-B',
    term: 'Term 2 Tuition & Transport',
    amount: 24200,
    dueDate: 'Dec 12, 2026',
    status: 'pending',
  },
  {
    id: 'INV-4025',
    studentName: 'Zainab Ali',
    grade: 'Grade 10-B',
    term: 'Term 2 Tuition',
    amount: 18500,
    dueDate: 'Dec 05, 2026',
    status: 'paid',
  },
];

export const TIMETABLE_BY_GRADE: Record<'Grade 9' | 'Grade 10' | 'Grade 11', TimetableSlot[]> = {
  'Grade 9': [
    { period: 'Period 1', time: '08:15 - 09:00', subject: 'Mathematics', teacher: 'P. Deshmukh', room: 'Room 201' },
    { period: 'Period 2', time: '09:05 - 09:50', subject: 'Physics', teacher: 'R. Kulkarni', room: 'Lab 02' },
    { period: 'Period 3', time: '10:05 - 10:50', subject: 'English Literature', teacher: 'S. Fernandes', room: 'Room 204' },
    { period: 'Period 4', time: '10:55 - 11:40', subject: 'Computer Science', teacher: 'A. Joshi', room: 'IT Wing 1' },
  ],
  'Grade 10': [
    { period: 'Period 1', time: '08:15 - 09:00', subject: 'Applied Mathematics', teacher: 'P. Deshmukh', room: 'Room 302' },
    { period: 'Period 2', time: '09:05 - 09:50', subject: 'Chemistry', teacher: 'M. Rao', room: 'Lab 01' },
    { period: 'Period 3', time: '10:05 - 10:50', subject: 'History & Civics', teacher: 'N. Bose', room: 'Room 305' },
    { period: 'Period 4', time: '10:55 - 11:40', subject: 'Biology', teacher: 'K. Menon', room: 'Bio Lab' },
  ],
  'Grade 11': [
    { period: 'Period 1', time: '08:15 - 09:00', subject: 'Calculus', teacher: 'V. Subramanian', room: 'Room 401' },
    { period: 'Period 2', time: '09:05 - 09:50', subject: 'Accountancy', teacher: 'D. Kapoor', room: 'Room 404' },
    { period: 'Period 3', time: '10:05 - 10:50', subject: 'Economics', teacher: 'T. Banerjee', room: 'Room 402' },
    { period: 'Period 4', time: '10:55 - 11:40', subject: 'Data Systems', teacher: 'A. Joshi', room: 'IT Wing 2' },
  ],
};

export const INITIAL_HARDWARE: HardwareNode[] = [
  {
    id: 'hw-1',
    name: 'Main Gate RFID Turnstile',
    location: 'North Campus Entry',
    protocol: 'TCP/IP Local Bridge',
    online: true,
    lastSync: 'Just now',
  },
  {
    id: 'hw-2',
    name: 'Staff Biometric Terminal',
    location: 'Administration Lobby',
    protocol: 'RS-485 / LAN',
    online: true,
    lastSync: '2 mins ago',
  },
  {
    id: 'hw-3',
    name: 'Automated Campus Bell',
    location: 'Central PA Controller',
    protocol: 'Relay + Schedule Sync',
    online: true,
    lastSync: 'Synced at 08:00 AM',
  },
  {
    id: 'hw-4',
    name: 'Library Barcode Counter',
    location: 'Academic Block B',
    protocol: 'USB HID / ERP Agent',
    online: false,
    lastSync: 'Standby',
  },
];
