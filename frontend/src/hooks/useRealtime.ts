import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export interface RealtimeMessage<T = unknown> {
  type: string;
  payload: T;
}

export function useRealtime(onMessage: (message: RealtimeMessage) => void) {
  const token = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (!token) return;
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws/realtime`);
    socket.onmessage = (event) => onMessage(JSON.parse(event.data));
    return () => socket.close();
  }, [token, onMessage]);
}
