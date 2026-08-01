import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QueueState, QueueStatus } from '../types';
import { MOCK_QUEUE } from '../constants';
import { eventBroker } from '../services/eventBroker';

interface QueueStore extends QueueState {
  timerActive: boolean;
  startTimer: () => void;
  stopTimer: () => void;
  reset: () => void;
  setNowServing: (num: number) => void;
  setTokenPass: (pass: Partial<QueueState>) => Promise<void>;
  rehydrateQueue: () => Promise<void>;
  _interval?: ReturnType<typeof setInterval>;
}

export const useQueueStore = create<QueueStore>((set, get) => ({
  ...MOCK_QUEUE,
  timerActive: false,

  startTimer: () => {
    if (get().timerActive) return;
    set({ timerActive: true });

    // Listen for external queue updates (e.g. from Doctor Console)
    const unsubscribe = eventBroker.subscribe('doctor_call_next', (newServing: number) => {
      get().setNowServing(newServing);
    });

    const interval = setInterval(() => {
      const { nowServing, peopleAhead, token } = get();
      const newServing = nowServing + 1;
      get().setNowServing(newServing);

      // Stop timer once served
      if (newServing >= token) {
        clearInterval(interval);
        set({ timerActive: false });
      }
    }, 120000); // 2 minutes standard tick for simulation fallback

    set({ _interval: interval });
  },

  setNowServing: (newServing: number) => {
    const { token } = get();
    const newAhead = Math.max(0, token - newServing);
    const newEstWait = newAhead * 5;

    let newStatus: QueueStatus = 'normal';
    if (newAhead === 0) newStatus = 'your-turn';
    else if (newAhead <= 3) newStatus = 'approaching';

    const updatedState = {
      nowServing: newServing,
      peopleAhead: newAhead,
      estWaitMinutes: newEstWait,
      status: newStatus,
    };

    set(updatedState);

    // Save updated token pass to local storage disk (Offline Storage)
    AsyncStorage.setItem('@mediq_queue_pass', JSON.stringify({
      ...get(),
      _interval: undefined // Don't serialize interval handle
    })).catch(() => {});

    eventBroker.publish('queue_updated', { nowServing: newServing, status: newStatus });
  },

  setTokenPass: async (pass: Partial<QueueState>) => {
    set(pass);
    await AsyncStorage.setItem('@mediq_queue_pass', JSON.stringify({
      ...get(),
      _interval: undefined
    }));
  },

  rehydrateQueue: async () => {
    try {
      const raw = await AsyncStorage.getItem('@mediq_queue_pass');
      if (raw) {
        const parsed = JSON.parse(raw);
        set({ ...parsed });
      }
    } catch {}
  },

  stopTimer: () => {
    const { _interval } = get();
    if (_interval) clearInterval(_interval);
    set({ timerActive: false, _interval: undefined });
  },

  reset: async () => {
    const { _interval } = get();
    if (_interval) clearInterval(_interval);
    await AsyncStorage.removeItem('@mediq_queue_pass');
    set({ ...MOCK_QUEUE, timerActive: false, _interval: undefined });
  },
}));
