import { create } from 'zustand';

interface ConnectionState {
  isConnected: boolean;
  reconnectAttempts: number;

  setConnected: (status: boolean) => void;
  incrementReconnect: () => void;
  resetReconnect: () => void;
}

export const useConnectionStore = create<ConnectionState>((set) => ({
  isConnected: false,
  reconnectAttempts: 0,

  setConnected: (status) => {
    set({ isConnected: status });
    if (status) {
      set({ reconnectAttempts: 0 });
    }
  },

  incrementReconnect: () => {
    set((state) => ({ reconnectAttempts: state.reconnectAttempts + 1 }));
  },

  resetReconnect: () => {
    set({ reconnectAttempts: 0 });
  },
}));
