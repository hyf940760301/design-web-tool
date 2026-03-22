import { create } from 'zustand';
import axios from 'axios';
import { API } from '@/constants';

interface SliderVerifyData {
  distance?: number;
  duration?: number;
  timestamp?: number;
  trail?: Array<{ x: number; y: number; t: number }>;
}

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  isVerifying: boolean;
  error: string | null;
  verify: (sliderData?: SliderVerifyData) => Promise<boolean>;
  logout: () => void;
  setToken: (token: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  isAuthenticated: false,
  isVerifying: false,
  error: null,

  verify: async (sliderData = {}) => {
    set({ isVerifying: true, error: null });
    try {
      const response = await axios.post<{ token: string }>(API.AUTH_VERIFY, sliderData);
      const { token } = response.data;
      set({ token, isAuthenticated: true, isVerifying: false });
      return true;
    } catch (err) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : '验证失败，请重试';
      set({ error: message, isVerifying: false });
      return false;
    }
  },

  logout: () => {
    set({ token: null, isAuthenticated: false, error: null });
  },

  setToken: (token) => {
    set({ token, isAuthenticated: true });
  },
}));
