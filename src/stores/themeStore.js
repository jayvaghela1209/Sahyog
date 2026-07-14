import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const THEMES = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'hc', label: 'High contrast' },
];

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
}

export const useThemeStore = create(
  persist(
    (set) => ({
      theme: 'light',
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    {
      name: 'sahayog.theme',
      onRehydrateStorage: () => (state) => {
        // index.html applies the theme pre-paint; re-apply here in case the
        // persisted value changed in another tab before hydration.
        if (state?.theme) applyTheme(state.theme);
      },
    }
  )
);
