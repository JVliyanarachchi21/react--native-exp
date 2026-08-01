import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { PatientProfile, StaffProfile } from '../types';

interface AuthState {
  isLoggedIn: boolean;
  isStaff: boolean;
  patient: PatientProfile | null;
  staff: StaffProfile | null;
  isLoading: boolean;

  // Actions
  loginPatient: (patient: PatientProfile) => Promise<void>;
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

  loginPatient: async (patient) => {
    set({ isLoggedIn: true, isStaff: false, patient, isLoading: false });
    await AsyncStorage.setItem('@mediq_user', JSON.stringify({ type: 'patient', data: patient }));
  },

  loginStaff: async (credentials) => {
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
        const parsed = JSON.parse(raw);
        set({
          isLoggedIn: true,
          isStaff: parsed.type === 'staff',
          patient: parsed.type === 'patient' ? parsed.data : null,
          staff: parsed.type === 'staff' ? parsed.data : null,
          isLoading: false
        });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  setPatient: (patient) => {
    set({ patient });
    AsyncStorage.setItem('@mediq_user', JSON.stringify({ type: 'patient', data: patient })).catch(() => {});
  },
}));
