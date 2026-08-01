import { api } from './api';
import type { ApiResponse, QueueState, QueueEntry, PatientQueueEntry } from '../types';
import { MOCK_QUEUE, MOCK_STAFF_QUEUE } from '../constants';

export const queueService = {
  getLiveQueueState: async (tokenId: string): Promise<ApiResponse<QueueState>> => {
    try {
      const res = await api.get('/api/queue/status');
      if (res.data.success) {
        const row = res.data.data;
        const state: QueueState = {
          ...MOCK_QUEUE,
          nowServing: row.now_serving,
          peopleAhead: Math.max(0, MOCK_QUEUE.token - row.now_serving),
          estWaitMinutes: Math.max(0, MOCK_QUEUE.token - row.now_serving) * 5,
        };
        return { success: true, data: state };
      }
      return { success: false, data: MOCK_QUEUE, error: res.data.error };
    } catch (err: any) {
      return { success: false, data: MOCK_QUEUE, error: err.message };
    }
  },

  getFullBoard: async (hospitalId: string, departmentId: string): Promise<ApiResponse<QueueEntry[]>> => {
    try {
      const statusRes = await api.get('/api/queue/status');
      if (statusRes.data.success) {
        const serving = statusRes.data.data.now_serving;
        const userToken = MOCK_QUEUE.token;
        const entries: QueueEntry[] = [];

        for (let i = 1; i <= 60; i++) {
          let status: QueueEntry['status'] = 'waiting';
          if (i < serving) status = 'done';
          else if (i === serving) status = 'in-room';
          else if (i === serving + 1) status = 'next';
          else if (i === userToken) status = 'you';
          
          if (i < serving && i % 8 === 0) status = 'absent';

          entries.push({
            token: i,
            status,
            visitType: i % 2 === 0 ? 'new' : 'followup',
            waitMinutes: status === 'waiting' ? (i - serving) * 5 : undefined,
          });
        }
        return { success: true, data: entries };
      }
      return { success: false, data: [] };
    } catch {
      return { success: false, data: [] };
    }
  },

  rejoinQueue: async (oldToken: number): Promise<ApiResponse<{ newToken: string; estWaitMinutes: number }>> => {
    // Call mock rejoin endpoint or bump value
    const newToken = String(oldToken + 15);
    return {
      success: true,
      data: {
        newToken,
        estWaitMinutes: 75,
      },
      message: 'Rejoined queue successfully.'
    };
  },

  getStaffQueue: async (hospitalId: string, departmentId: string): Promise<ApiResponse<PatientQueueEntry[]>> => {
    return {
      success: true,
      data: MOCK_STAFF_QUEUE,
    };
  },
};
