// stores/useAuthStore.ts — User session + role management.
// Supports both Supabase auth and demo role selection (no auth required).

import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { Session, User } from '@supabase/supabase-js';
import type { UserRole } from '@/types';

interface AuthState {
  user: User | null;
  session: Session | null;
  role: UserRole | null;
  barangayId: string | null; // only set for captain role
  loading: boolean;

  signIn: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
  restoreSession: () => Promise<() => void>;
  setDemoRole: (role: UserRole, barangayId?: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  role: null,
  barangayId: null,
  loading: true,

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return error.message;
    return null;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null, role: null, barangayId: null });
  },

  restoreSession: async () => {
    const { data } = await supabase.auth.getSession();
    set({
      session: data.session,
      user: data.session?.user ?? null,
      loading: false,
    });

    const { data: authData } = supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null });
    });

    return () => authData.subscription.unsubscribe();
  },

  /** Demo mode: bypass auth and set role directly. */
  setDemoRole: (role, barangayId = 'brgy-2') => {
    set({
      role,
      barangayId: role === 'captain' ? barangayId : null,
      loading: false,
    });
  },
}));
