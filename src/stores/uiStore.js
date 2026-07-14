import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * App-shell UI state. Kept deliberately small — transient widget state
 * (dialog open flags, form state) belongs in component state, not here.
 */
export const useUiStore = create(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      mobileNavOpen: false,
      paletteOpen: false,
      /** Simulated failure rate for the fake API: 'off' | 'low' | 'high'. */
      chaosMode: 'low',

      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setMobileNavOpen: (mobileNavOpen) => set({ mobileNavOpen }),
      setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
      setChaosMode: (chaosMode) => set({ chaosMode }),
    }),
    {
      name: 'sahayog.ui',
      partialize: (s) => ({ sidebarCollapsed: s.sidebarCollapsed, chaosMode: s.chaosMode }),
    }
  )
);
