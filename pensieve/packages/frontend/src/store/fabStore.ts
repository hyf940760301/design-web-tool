import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { FABLibrary } from '@/types';
import { STORAGE_KEYS } from '@/constants';

interface FABState {
  libraries: FABLibrary[];
  currentLibrary: FABLibrary | null;

  addLibrary: (library: FABLibrary) => void;
  deleteLibrary: (id: string) => void;
  setCurrentLibrary: (id: string | null) => void;
}

export const useFabStore = create<FABState>()(
  persist(
    (set, get) => ({
      libraries: [],
      currentLibrary: null,

      addLibrary: (library) => {
        set((state) => ({
          libraries: [...state.libraries, library],
        }));
      },

      deleteLibrary: (id) => {
        set((state) => ({
          libraries: state.libraries.filter((l) => l.id !== id),
          currentLibrary: state.currentLibrary?.id === id ? null : state.currentLibrary,
        }));
      },

      setCurrentLibrary: (id) => {
        if (!id) {
          set({ currentLibrary: null });
          return;
        }
        const library = get().libraries.find((l) => l.id === id) ?? null;
        set({ currentLibrary: library });
      },
    }),
    {
      name: STORAGE_KEYS.FAB_LIBRARIES,
    },
  ),
);

export const useFABStore = useFabStore;
