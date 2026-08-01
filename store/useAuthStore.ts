import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PatientProfile, StaffProfile } from '../types';
import { MOCK_PATIENT } from '../constants';

interface AuthState {
  isLoggedIn: boolean;
  isStaff: boolean;
  patient: PatientProfile | null;
  staff: StaffProfile | null;
  isLoading: boolean;

  // Actions
  loginPatient: (credentials: { phone: string; otp: string }) => Promise<boolean>;
  loginStaff: (credentials: { staffId: string; password: string; role: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  rehydrate: () => Promise<void>;
  setPatient: (patient: PatientProfile) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  isLoggedIn: false,
  isStaff: false,
  patient: null,
  staff: null,
  isLoading: true,

  loginPatient: async (credentials) => {
    // Mock: any OTP "1234" works
    if (credentials.otp !== '1234') return false;
    const patient = MOCK_PATIENT;
    set({ isLoggedIn: true, isStaff: false, patient, isLoading: false });
    await AsyncStorage.setItem('@mediq_user', JSON.stringify({ type: 'patient', data: patient }));
    return true;
  },

  loginStaff: async (credentials) => {
    // Mock: any password "staff123" works
    if (credentials.password !== 'staff123') return false;
    const staff: StaffProfile = {
      id: credentials.staffId,
      name: 'Dr. Rohan Perera',
      role: 'doctor',
      department: 'Cardiology OPD',
      hospital: 'National Hospital, Colombo',
    };
    set({ isLoggedIn: true, isStaff: true, staff, isLoading: false });
    await AsyncStorage.setItem('@mediq_user', JSON.stringify({ type: 'staff', data: staff }));
    return true;
  },

  logout: async () => {
    await AsyncStorage.removeItem('@mediq_user');
    set({ isLoggedIn: false, isStaff: false, patient: null, staff: null });
  },

  rehydrate: async () => {
    try {
      const raw = await AsyncStorage.getItem('@mediq_user');
      if (raw) {
        const { type, data } = JSON.parse(raw);
        if (type === 'patient') {
          set({ isLoggedIn: true, isStaff: false, patient: data, isLoading: false });
        } else if (type === 'staff') {
          set({ isLoggedIn: true, isStaff: true, staff: data, isLoading: false });
        }
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setPatient: (patient) => set({ patient }),
}));
