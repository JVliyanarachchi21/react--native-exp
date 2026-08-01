import { create } from 'zustand';
import type { QueueState, QueueStatus } from '../types';
import { MOCK_QUEUE } from '../constants';

interface QueueStore extends QueueState {
  timerActive: boolean;
  startTimer: () => void;
  stopTimer: () => void;
  reset: () => void;
  _interval?: ReturnType<typeof setInterval>;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  ...MOCK_QUEUE,
  timerActive: false,

  startTimer: () => {
    if (get().timerActive) return;
    set({ timerActive: true });

    const interval = setInterval(() => {
      const { nowServing, peopleAhead, token } = get();
      const newServing = nowServing + 1;
      const newAhead = Math.max(0, token - newServing);
      const newEstWait = newAhead * 5; // ~5 min per patient

      let newStatus: QueueStatus = 'normal';
      if (newAhead === 0) newStatus = 'your-turn';
      else if (newAhead <= 3) newStatus = 'approaching';

      set({
        nowServing: newServing,
        peopleAhead: newAhead,
        estWaitMinutes: newEstWait,
        status: newStatus,
      });

      // Stop timer once served
      if (newServing >= token) {
        clearInterval(interval);
        set({ timerActive: false });
      }
    }, 10000); // every 10 seconds

    set({ _interval: interval });
  },

  stopTimer: () => {
    const { _interval } = get();
    if (_interval) clearInterval(_interval);
    set({ timerActive: false, _interval: undefined });
  },

  reset: () => {
    const { _interval } = get();
    if (_interval) clearInterval(_interval);
    set({ ...MOCK_QUEUE, timerActive: false, _interval: undefined });
  },
}));
