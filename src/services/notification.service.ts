import { simulateNetworkDelay } from './api';
import type { ApiResponse, Notification } from '../types';
import { MOCK_NOTIFICATIONS } from '../constants';

export const notificationService = {
  getNotifications: async (patientId: string): Promise<ApiResponse<Notification[]>> => {
    return simulateNetworkDelay({
      success: true,
      data: MOCK_NOTIFICATIONS,
    });
  },

  sendEmergencySOS: async (
    patientId: string,
    hospitalId: string,
    gpsCoordinates: { lat: number; lng: number }
  ): Promise<ApiResponse<{ responseId: string }>> => {
    return simulateNetworkDelay({
      success: true,
      data: { responseId: `SOS_${Date.now()}` },
      message: 'Emergency alert broadcasted. Security team has been dispatched.',
    }, 1500); // 1.5 seconds simulation for SOS response dispatching
  },
};
