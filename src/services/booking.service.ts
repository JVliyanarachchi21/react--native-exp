import { api } from './api';
import type { ApiResponse, Appointment, Hospital } from '../types';

export const bookingService = {
  searchHospitals: async (query: string): Promise<ApiResponse<Hospital[]>> => {
    try {
      const res = await api.get(`/api/clinics/search?q=${encodeURIComponent(query)}`);
      if (res.data.success) {
        return { success: true, data: res.data.data };
      }
      return { success: false, data: [], error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: [],
        error: err.response?.data?.error || 'Failed to search hospitals.'
      };
    }
  },

  getHospitalDetails: async (id: string): Promise<ApiResponse<Hospital | undefined>> => {
    try {
      const res = await api.get(`/api/clinics/${id}`);
      if (res.data.success) {
        return { success: true, data: res.data.data };
      }
      return { success: false, data: undefined, error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: undefined,
        error: err.response?.data?.error || 'Failed to load hospital details.'
      };
    }
  },

  createAppointment: async (appt: Omit<Appointment, 'id' | 'status' | 'token' | 'createdAt'>): Promise<ApiResponse<Appointment>> => {
    try {
      const payload = {
        patientId: appt.patientId,
        hospitalId: appt.hospitalId,
        hospitalName: appt.hospital,
        departmentName: appt.department,
        doctorName: appt.doctorName,
        room: appt.room,
        date: appt.date,
        time: appt.time,
        visitType: appt.visitType,
        symptoms: appt.symptoms,
      };

      const res = await api.post('/api/booking/book', payload);
      if (res.data.success) {
        const confirmedAppt: Appointment = {
          ...appt,
          id: res.data.data.id,
          token: res.data.data.token,
          status: 'confirmed',
          createdAt: new Date().toISOString(),
        };
        return {
          success: true,
          data: confirmedAppt,
          message: 'OPD Slot confirmed in SQLite database.'
        };
      }
      return { success: false, data: {} as any, error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: {} as any,
        error: err.response?.data?.error || 'Failed to book appointment.'
      };
    }
  },

  getAppointments: async (patientId: string): Promise<ApiResponse<Appointment[]>> => {
    try {
      const res = await api.get(`/api/booking/list/${patientId}`);
      if (res.data.success) {
        return {
          success: true,
          data: res.data.data.map((row: any) => ({
            id: row.id,
            patientId: row.patient_id,
            hospital: row.hospital_name,
            hospitalId: row.hospital_id,
            department: row.department,
            doctorName: row.doctor_name,
            room: row.room,
            date: row.date,
            time: row.time,
            token: row.token,
            status: row.status,
            visitType: row.visit_type,
            symptoms: row.symptoms,
            createdAt: row.created_at,
          }))
        };
      }
      return { success: false, data: [], error: res.data.error };
    } catch (err: any) {
      return {
        success: false,
        data: [],
        error: err.response?.data?.error || 'Failed to fetch appointments.'
      };
    }
  },
};
