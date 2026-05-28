// stores/useSyncStore.ts — Offline queue management for ground reports.
// Reports submitted while offline are queued here and flushed when connectivity returns.

import { create } from 'zustand';
import type { Report } from '@/types';
import { supabase } from '@/lib/supabase';

interface SyncState {
  queuedReports: Report[];
  lastSyncAt: number | null;
  isOnline: boolean;
  syncQueueDepth: number;

  enqueueReport: (report: Report) => void;
  flushQueue: () => Promise<void>;
  setOnlineStatus: (online: boolean) => void;
}

export const useSyncStore = create<SyncState>((set, get) => ({
  queuedReports: [],
  lastSyncAt: null,
  isOnline: true,
  syncQueueDepth: 0,

  enqueueReport: (report) => {
    set((state) => ({
      queuedReports: [...state.queuedReports, report],
      syncQueueDepth: state.queuedReports.length + 1,
    }));
  },

  flushQueue: async () => {
    const { queuedReports, isOnline } = get();
    if (!isOnline || queuedReports.length === 0) return;

    const toSync = [...queuedReports];
    try {
      const { error } = await supabase.from('reports').insert(toSync);
      if (!error) {
        set({ queuedReports: [], syncQueueDepth: 0, lastSyncAt: Date.now() });
      }
    } catch {
      // Silently retain queue — will retry on next connectivity event
    }
  },

  setOnlineStatus: (online) => {
    set({ isOnline: online });
    if (online) {
      void get().flushQueue();
    }
  },
}));
