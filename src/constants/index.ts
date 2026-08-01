import type { Hospital, Appointment, Notification, PatientQueueEntry } from '../types';

// ─── Premium Design Tokens ────────────────────────────────
export const COLORS = {
  primaryBlue:    '#4361EE', // Electric Indigo
  primaryDark:    '#3A0CA3', // Deep Violet
  tealGreen:      '#06D6A0', // Emerald Green
  tealLight:      '#4CC9F0', // Neon Sky Blue
  tokenPurple:    '#7209B7', // Violet
  tokenMagenta:   '#F72585', // Neon Pink-Red
  emergencyRed:   '#E63946', // Crimson Red
  emergencyLight: '#FF4D6D', // Crimson Light
  warningAmber:   '#FFB703', // Yellow Amber
  warningLight:   '#FFD166', // Yellow Soft
  primaryLight:   '#E6F4FE', // Light Blue Accent
  successGreen:   '#06D6A0', // Backward compatible green
  appBg:          '#F4F7FC', // Soft Grey-Blue Ambient
  cardWhite:      '#FFFFFF', // Glass Card Base
  textDark:       '#0F172A', // Deep Slate
  textMuted:      '#64748B', // Soft Slate
  divider:        'rgba(67, 97, 238, 0.08)', // Translucent Glass Divider
} as const;

export const RADIUS = {
  badge:    10,
  button:   16,
  card:     24,
  heroCard: 32,
  pill:     999,
} as const;

export const SHADOW = {
  card: {
    shadowColor: '#3A0CA3',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
  },
  elevated: {
    shadowColor: '#3A0CA3',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 28,
    elevation: 6,
  },
  token: {
    shadowColor: '#7209B7',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.16,
    shadowRadius: 36,
    elevation: 10,
  },
} as const;

export const FONT_SIZE = {
  micro:       11,
  caption:     13,
  body:        15,
  cardTitle:   18,
  sectionHead: 22,
  screenTitle: 28,
  hero:        36,
  token:       64,
} as const;

// ─── Mock Data ────────────────────────────────────────────
export const MOCK_PATIENT = {
  id:              'P001',
  name:            'Nimal Perera',
  nic:             '199X XXXX V',
  phone:           '+94 77X XXX XXX',
  dob:             '1990-01-01',
  gender:          'male' as const,
  bloodType:       'O+',
  conditions:      ['Hypertension'],
  preferredHospital: 'National Hospital, Colombo',
  caregiver: {
    name:         'Amali Perera',
    phone:        '+94 71X XXX XXX',
    relationship: 'Spouse',
  },
};

export const MOCK_QUEUE = {
  token:           47,
  nowServing:      43,
  peopleAhead:     4,
  estWaitMinutes:  18,
  status:          'normal' as const,
  department:      'Cardiology OPD',
  hospital:        'National Hospital, Colombo',
  doctor:          'Dr. Rohan Perera',
  room:            'Room 3',
  sessionDate:     'Tuesday, 29 July 2026',
  sessionTime:     '09:00 AM',
};

export const MOCK_HOSPITALS: Hospital[] = [
  {
    id: 'H001',
    name: 'National Hospital, Colombo',
    type: 'government',
    address: 'Regent Street, Colombo 08',
    phone: '011-269 1111',
    distance: '2.3 km',
    opdHours: 'Mon–Fri, 8:00 AM – 12:00 PM',
    overallStatus: 'busy',
    departments: [
      {
        id: 'D001', name: 'Cardiology OPD', icon: '❤️',
        doctor: 'Dr. Rohan Perera', doctorQual: 'MBBS, MD (Cardiology)',
        rating: 4.8, reviewCount: 47,
        waitStatus: 'busy', waitMinutes: 45, slotsLeft: 8, room: 'Room 3',
      },
      {
        id: 'D002', name: 'Eye OPD', icon: '👁',
        doctor: 'Dr. Priya Wijesinghe', doctorQual: 'DO, MS',
        rating: 4.5, reviewCount: 32,
        waitStatus: 'moderate', waitMinutes: 25, slotsLeft: 14, room: 'Room 7',
      },
      {
        id: 'D003', name: 'General Medicine', icon: '🏥',
        doctor: 'Dr. Sunil Fernando', doctorQual: 'MBBS',
        rating: 4.2, reviewCount: 89,
        waitStatus: 'clear', waitMinutes: 12, slotsLeft: 22, room: 'Room 1',
      },
    ],
  },
  {
    id: 'H002',
    name: 'Ragama Teaching Hospital',
    type: 'teaching',
    address: 'Ragama, Gampaha',
    phone: '011-295 0001',
    distance: '8.1 km',
    opdHours: 'Mon–Fri, 8:00 AM – 1:00 PM',
    overallStatus: 'moderate',
    departments: [
      {
        id: 'D004', name: 'General Medicine', icon: '🏥',
        doctor: 'Dr. Chamara Silva', doctorQual: 'MBBS, MD',
        rating: 4.3, reviewCount: 65,
        waitStatus: 'moderate', waitMinutes: 30, slotsLeft: 18, room: 'Room 2',
      },
      {
        id: 'D005', name: 'ENT OPD', icon: '👂',
        doctor: 'Dr. Renuka Perera', doctorQual: 'MBBS, DLO',
        rating: 4.6, reviewCount: 29,
        waitStatus: 'clear', waitMinutes: 15, slotsLeft: 12, room: 'Room 5',
      },
    ],
  },
  {
    id: 'H003',
    name: 'Colombo South Hospital',
    type: 'district',
    address: 'Kalubowila, Dehiwala',
    phone: '011-271 2222',
    distance: '5.7 km',
    opdHours: 'Mon–Fri, 7:30 AM – 12:00 PM',
    overallStatus: 'clear',
    departments: [
      {
        id: 'D006', name: 'General Medicine', icon: '🏥',
        doctor: 'Dr. Asanka Wijesekara', doctorQual: 'MBBS',
        rating: 4.0, reviewCount: 41,
        waitStatus: 'clear', waitMinutes: 10, slotsLeft: 25, room: 'Room 1',
      },
    ],
  },
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'A001',
    patientId: 'P001',
    hospital: 'National Hospital, Colombo',
    hospitalId: 'H001',
    department: 'Cardiology OPD',
    doctorName: 'Dr. Rohan Perera',
    room: 'Room 3',
    date: '29 July 2026',
    time: '09:00 AM',
    token: '047',
    status: 'confirmed',
    visitType: 'followup',
    symptoms: 'Chest tightness and shortness of breath',
    createdAt: '2026-07-28T10:00:00Z',
  },
  {
    id: 'A002',
    patientId: 'P001',
    hospital: 'National Hospital, Colombo',
    hospitalId: 'H001',
    department: 'Eye OPD',
    doctorName: 'Dr. Priya Wijesinghe',
    room: 'Room 7',
    date: '02 Aug 2026',
    time: '10:30 AM',
    token: '023',
    status: 'pending',
    visitType: 'new',
    symptoms: 'Blurred vision',
    createdAt: '2026-07-29T14:00:00Z',
  },
  {
    id: 'A003',
    patientId: 'P001',
    hospital: 'National Hospital, Colombo',
    hospitalId: 'H001',
    department: 'Cardiology OPD',
    doctorName: 'Dr. Rohan Perera',
    room: 'Room 3',
    date: '15 July 2026',
    time: '09:00 AM',
    token: '031',
    status: 'served',
    visitType: 'followup',
    createdAt: '2026-07-14T10:00:00Z',
  },
];

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'N001',
    type: 'queue',
    title: 'You are 3 tokens away!',
    preview: 'Please head to Cardiology OPD Room 3 now',
    fullMessage: 'Your token #047 is 3 positions away. Please make your way to Cardiology OPD, Room 3 at National Hospital, Colombo immediately.',
    timestamp: '2 min ago',
    read: false,
    actionData: { screen: 'queue' },
  },
  {
    id: 'N002',
    type: 'booking',
    title: 'Booking Confirmed ✅',
    preview: 'Dr. Rohan Perera · 09:00 AM · Token #047',
    fullMessage: 'Your OPD appointment has been confirmed.\n\nHospital: National Hospital, Colombo\nDepartment: Cardiology OPD\nDoctor: Dr. Rohan Perera\nDate: Tuesday, 29 July 2026\nTime: 09:00 AM\nToken: #047\nRoom: Room 3\n\nPlease arrive 15 minutes early and bring your NIC and any previous prescriptions.',
    timestamp: '2 hrs ago',
    read: false,
    actionData: { screen: 'token', appointmentId: 'A001' },
  },
  {
    id: 'N003',
    type: 'delay',
    title: 'Session Delayed',
    preview: 'Cardiology OPD delayed ~20 mins. New ETA: 10:30 AM',
    fullMessage: 'The Cardiology OPD session at National Hospital has been delayed by approximately 20 minutes. The updated estimated start time is 10:30 AM. We apologise for the inconvenience.',
    timestamp: '1 hr ago',
    read: false,
    actionData: {},
  },
  {
    id: 'N004',
    type: 'served',
    title: 'Consultation Complete ✅',
    preview: 'You were served. Rate your experience →',
    fullMessage: 'Your consultation with Dr. Rohan Perera on 15 July 2026 is complete. How was your experience today?',
    timestamp: 'Yesterday',
    read: true,
    actionData: { appointmentId: 'A003' },
  },
  {
    id: 'N005',
    type: 'emergency',
    title: 'Emergency Acknowledged',
    preview: 'Security team responded at 2:34 PM',
    fullMessage: 'Your emergency SOS sent on 27 July 2026 at 2:32 PM has been acknowledged. A security team member arrived at your location at 2:34 PM.',
    timestamp: '2 days ago',
    read: true,
    actionData: {},
  },
];

export const MOCK_STAFF_QUEUE: PatientQueueEntry[] = [
  { token: 40, name: 'Mr. K. Dissanayake', visitType: 'followup', symptoms: 'BP check', status: 'done', waitMinutes: 0 },
  { token: 41, name: 'Ms. P. Fernando', visitType: 'new', symptoms: 'Chest pain', status: 'done', waitMinutes: 0 },
  { token: 42, name: 'Mr. R. Jayawardena', visitType: 'followup', symptoms: 'Routine checkup', status: 'done', waitMinutes: 0 },
  { token: 43, name: 'Mr. A. Kumara Silva', visitType: 'followup', symptoms: 'Angina follow-up', status: 'in-room', waitMinutes: 0 },
  { token: 44, name: 'Mr. Nimal Perera', visitType: 'new', symptoms: 'Chest tightness and shortness of breath', status: 'next', waitMinutes: 8 },
  { token: 45, name: 'Ms. K. Rodrigo', visitType: 'followup', symptoms: 'Hypertension management', status: 'waiting', waitMinutes: 12 },
  { token: 46, name: 'Mr. D. Weerasinghe', visitType: 'new', symptoms: 'Palpitations', status: 'waiting', waitMinutes: 18 },
  { token: 47, name: 'Mr. S. Bandara', visitType: 'followup', symptoms: 'Medication review', status: 'waiting', waitMinutes: 22 },
  { token: 48, name: 'Ms. N. Perera', visitType: 'new', symptoms: 'Shortness of breath', status: 'waiting', waitMinutes: 28 },
  { token: 49, name: 'Mr. T. Silva', visitType: 'followup', symptoms: 'Post-procedure check', status: 'waiting', waitMinutes: 34 },
  { token: 51, name: 'Mr. P. Gunaratne', visitType: 'new', symptoms: 'Chest pain', status: 'absent', waitMinutes: 0 },
];
