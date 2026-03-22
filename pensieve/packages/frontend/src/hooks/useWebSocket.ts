import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuthStore } from '@/store/authStore';
import { useConnectionStore } from '@/store/connectionStore';

const MAX_RECONNECT_DELAY = 30_000;
const HEARTBEAT_INTERVAL = 15_000;

let sharedSocket: Socket | null = null;
let refCount = 0;

function getReconnectDelay(attempts: number): number {
  const delay = Math.min(1000 * Math.pow(2, attempts), MAX_RECONNECT_DELAY);
  return delay;
}

export function useWebSocket() {
  const token = useAuthStore((s) => s.token);
  const { setConnected, incrementReconnect, resetReconnect } = useConnectionStore();
  const isConnected = useConnectionStore((s) => s.isConnected);
  const heartbeatRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (!token) return;

    refCount++;

    if (!sharedSocket) {
      sharedSocket = io({
        auth: { token },
        transports: ['websocket', 'polling'],
        reconnection: false,
      });

      const socket = sharedSocket;

      socket.on('connect', () => {
        setConnected(true);
        resetReconnect();

        heartbeatRef.current = setInterval(() => {
          socket.emit('heartbeat', { timestamp: Date.now() });
        }, HEARTBEAT_INTERVAL);
      });

      socket.on('disconnect', () => {
        setConnected(false);
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
        }
        attemptReconnect(socket);
      });

      socket.on('connect_error', () => {
        setConnected(false);
        attemptReconnect(socket);
      });
    }

    function attemptReconnect(socket: Socket) {
      const attempts = useConnectionStore.getState().reconnectAttempts;
      const delay = getReconnectDelay(attempts);
      incrementReconnect();

      setTimeout(() => {
        if (socket && !socket.connected) {
          socket.connect();
        }
      }, delay);
    }

    return () => {
      refCount--;
      if (refCount <= 0 && sharedSocket) {
        if (heartbeatRef.current) {
          clearInterval(heartbeatRef.current);
        }
        sharedSocket.disconnect();
        sharedSocket = null;
        refCount = 0;
        setConnected(false);
      }
    };
  }, [token, setConnected, incrementReconnect, resetReconnect]);

  const emit = useCallback(
    <T>(event: string, data: T) => {
      if (sharedSocket?.connected) {
        sharedSocket.emit(event, data);
      }
    },
    [],
  );

  const on = useCallback(<T>(event: string, handler: (data: T) => void) => {
    sharedSocket?.on(event, handler as (...args: unknown[]) => void);
  }, []);

  const off = useCallback(<T>(event: string, handler: (data: T) => void) => {
    sharedSocket?.off(event, handler as (...args: unknown[]) => void);
  }, []);

  return {
    socket: sharedSocket,
    isConnected,
    emit,
    on,
    off,
  };
}
