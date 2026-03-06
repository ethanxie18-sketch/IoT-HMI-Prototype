import { useCallback, useEffect, useRef, useState } from 'react';

export function useReconnectWebSocket(url: string) {
  const [readyState, setReadyState] = useState<number>(0);
  const [lastMessage, setLastMessage] = useState<MessageEvent | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const retryRef = useRef(0);
  const timerRef = useRef<number>();

  const connect = useCallback(() => {
    if (!url) return;
    const ws = new WebSocket(url);
    wsRef.current = ws;
    ws.onopen = () => {
      retryRef.current = 0;
      setReadyState(ws.readyState);
    };
    ws.onmessage = (event) => setLastMessage(event);
    ws.onclose = () => {
      setReadyState(ws.readyState);
      const retry = Math.min(10000, 1000 + retryRef.current * 1000);
      retryRef.current += 1;
      timerRef.current = window.setTimeout(connect, retry);
    };
    ws.onerror = () => {
      setReadyState(ws.readyState);
      ws.close();
    };
  }, [url]);

  const send = useCallback((data: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  return { readyState, lastMessage, send };
}
