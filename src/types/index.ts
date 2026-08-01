// ─── Patient ─────────────────────────────────────────────
export interface PatientProfile {
  id: string;
  name: string;
  nic: string;
  phone: string;
  dob: string;
  gender: 'male' | 'female' | 'other';
  bloodType?: string;
  conditions?: string[];
  preferredHospital?: string;
  caregiver?: {
    name: string;
    phone: string;
    relationship: string;
  };
  avatarUri?: string;
}

// ─── Hospital ─────────────────────────────────────────────
export interface Department {
  id: string;
  name: string;
  icon: string;
  doctor: string;
  doctorQual: string;
  rating: number;
  reviewCount: number;
  waitStatus: 'clear' | 'moderate' | 'busy';
  waitMinutes: number;
  slotsLeft: number;
  room: string;
}

export interface Hospital {
  id: string;
  name: string;
  type: 'government' | 'teaching' | 'district';
  address: string;
  phone: string;
  distance: string;
  opdHours: string;
  departments: Department[];
  overallStatus: 'clear' | 'moderate' | 'busy';
}

// ─── Appointment ──────────────────────────────────────────
export type AppointmentStatus = 'confirmed' | 'pending' | 'pending_payment' | 'served' | 'cancelled' | 'missed';

export interface Appointment {
  id: string;
  patientId: string;
  hospital: string;
  hospitalId: string;
  department: string;
  doctorName: string;
  room: string;
  date: string;
  time: string;
  token: string;
  status: AppointmentStatus;
  visitType: 'new' | 'followup';
  symptoms?: string;
  createdAt: string;
}

// ─── Queue ────────────────────────────────────────────────
export type QueueStatus = 'normal' | 'approaching' | 'your-turn' | 'missed';

export interface QueueState {
  token: number;
  nowServing: number;
  peopleAhead: number;
  estWaitMinutes: number;
  status: QueueStatus;
  department: string;
  hospital: string;
  doctor: string;
  room: string;
  sessionDate: string;
  sessionTime: string;
}

export interface QueueEntry {
  token: number;
  status: 'waiting' | 'next' | 'in-room' | 'done' | 'absent' | 'you';
  visitType?: 'new' | 'followup';
  waitMinutes?: number;
}

// ─── Notification ─────────────────────────────────────────
export type NotificationType = 'queue' | 'booking' | 'delay' | 'served' | 'emergency';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  preview: string;
  fullMessage: string;
  timestamp: string;
  read: boolean;
  actionData?: Record<string, string>;
}

// ─── Staff ────────────────────────────────────────────────
export type StaffRole = 'doctor' | 'nurse' | 'receptionist' | 'admin';

export interface StaffProfile {
  id: string;
  name: string;
  role: StaffRole;
  department: string;
  hospital: string;
}

export interface PatientQueueEntry {
  token: number;
  name: string;
  visitType: 'new' | 'followup';
  symptoms: string;
  status: 'waiting' | 'next' | 'in-room' | 'done' | 'absent';
  waitMinutes: number;
  lastVisit?: string;
  lastVisitNote?: string;
}

// ─── API ─────────────────────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}
