import { useState, useCallback, useRef } from 'react';
import axios, { type AxiosRequestConfig, type AxiosError } from 'axios';
import { v4 as uuidv4 } from 'uuid';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/toast';

interface RequestState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
}

interface UseRequestOptions {
  showErrorToast?: boolean;
}

export function useRequest<T = Record<string, unknown>>(options: UseRequestOptions = {}) {
  const { showErrorToast = true } = options;
  const [state, setState] = useState<RequestState<T>>({
    data: null,
    loading: false,
    error: null,
  });
  const abortControllerRef = useRef<AbortController | null>(null);
  const { addToast } = useToast();

  const request = useCallback(
    async (urlOrConfig: string | AxiosRequestConfig, config?: AxiosRequestConfig): Promise<T | null> => {
      abortControllerRef.current?.abort();
      const abortController = new AbortController();
      abortControllerRef.current = abortController;

      setState({ data: null, loading: true, error: null });

      const finalConfig: AxiosRequestConfig =
        typeof urlOrConfig === 'string'
          ? { url: urlOrConfig, ...config }
          : urlOrConfig;

      try {
        const token = useAuthStore.getState().token;
        const response = await axios<T>({
          ...finalConfig,
          signal: abortController.signal,
          headers: {
            ...finalConfig.headers,
            ...(token ? { 'x-slider-token': token } : {}),
            'x-request-id': uuidv4(),
          },
        });

        setState({ data: response.data, loading: false, error: null });
        return response.data;
      } catch (err) {
        if (axios.isCancel(err)) return null;

        const axiosError = err as AxiosError<{ message?: string }>;

        if (axiosError.response?.status === 401) {
          useAuthStore.getState().logout();
          window.location.href = '/';
          return null;
        }

        const message =
          axiosError.response?.data?.message ?? axiosError.message ?? '请求失败';

        setState({ data: null, loading: false, error: message });

        if (showErrorToast) {
          addToast({ type: 'error', message });
        }

        return null;
      }
    },
    [showErrorToast, addToast],
  );

  const cancel = useCallback(() => {
    abortControllerRef.current?.abort();
  }, []);

  return {
    ...state,
    request,
    cancel,
  };
}
