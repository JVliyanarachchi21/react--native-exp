import { api } from './api';
import type { ApiResponse, PatientProfile, StaffProfile } from '../types';

export const authService = {
  registerPhone: async (phone: string, nic: string): Promise<ApiResponse<{ sessionId: string; otp?: string }>> => {
    try {
      const res = await api.post('/api/auth/register', { phone, nic });
      return res.data;
    } catch (err: any) {
      return {
        success: false,
        data: {} as any,
        error: err.response?.data?.error || 'Failed to register phone number.'
      };
    }
  },

  verifyOtp: async (sessionId: string, otp: string, phone?: string, nic?: string): Promise<ApiResponse<{ token: string; isNewUser: boolean; user?: any }>> => {
    try {
      const res = await api.post('/api/auth/verify', { otp, phone, nic });
      if (res.data.success) {
        return {
          success: true,
          data: {
            token: 'real_jwt_mock_token',
            isNewUser: res.data.data.isNewUser,
            user: res.data.data.user
          }
        };
      }
      return { success: false, data: {} as any, error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: {} as any,
        error: err.response?.data?.error || 'Verification failed.'
      };
    }
  },

  setupProfile: async (profile: Omit<PatientProfile, 'id'> & { id?: string }): Promise<ApiResponse<PatientProfile>> => {
    try {
      const res = await api.post('/api/auth/profile', profile);
      if (res.data.success) {
        return {
          success: true,
          data: profile as PatientProfile,
          message: 'Profile completed.'
        };
      }
      return { success: false, data: {} as any, error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: {} as any,
        error: err.response?.data?.error || 'Profile update failed.'
      };
    }
  },

  loginStaff: async (staffId: string, password: string, role: string): Promise<ApiResponse<StaffProfile>> => {
    if (password !== 'staff123') {
      return {
        success: false,
        data: {} as StaffProfile,
        error: 'Invalid Staff ID or Password. Hint: staff123',
      };
    }
    return {
      success: true,
      data: {
        id: staffId,
        name: 'Dr. Rohan Perera',
        role: role as any,
        department: 'Cardiology OPD',
        hospital: 'National Hospital, Colombo',
      },
    };
  },
};
