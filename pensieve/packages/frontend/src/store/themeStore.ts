import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '@/types';
import { STORAGE_KEYS } from '@/constants';

interface ThemeState {
  mode: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

function applyThemeClass(mode: ThemeMode) {
  const root = document.documentElement;
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'light',

      toggleTheme: () => {
        set((state) => {
          const next: ThemeMode = state.mode === 'light' ? 'dark' : 'light';
          applyThemeClass(next);
          return { mode: next };
        });
      },

      setTheme: (mode) => {
        applyThemeClass(mode);
        set({ mode });
      },
    }),
    {
      name: STORAGE_KEYS.THEME,
      onRehydrateStorage: () => {
        return (state) => {
          if (state) {
            applyThemeClass(state.mode);
          }
        };
      },
    },
  ),
);
