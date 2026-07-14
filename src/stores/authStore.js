import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Session state only — all auth LOGIC lives in services/authService.js.
 * Persisted so a refresh keeps the user signed in.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    { name: 'sahayog.auth' }
  )
);
