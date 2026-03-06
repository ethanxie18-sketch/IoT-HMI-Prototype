import { useEffect, useMemo, useState } from 'react';
import { getWebSocketUrl } from '../api/ws';
import { fetchHistory, fetchSnapshot } from '../api/telemetry';
import { TelemetryPayload } from '../types/telemetry';
import { throttle } from '../utils/throttle';
import { useReconnectWebSocket } from './useReconnectWebSocket';

type TelemetryMessage = {
  type: 'telemetry';
  data: { device_id: string; latest: TelemetryPayload | null };
};

type TelemetryStreamOptions = {
  enablePoll?: boolean;
  pollIntervalMs?: number;
};

export function useTelemetryStream(
  deviceId = 'device-001',
  options?: TelemetryStreamOptions,
) {
  const [latest, setLatest] = useState<TelemetryPayload | null>(null);
  const [history, setHistory] = useState<TelemetryPayload[]>([]);
  const url = getWebSocketUrl();
  const { lastMessage, readyState } = useReconnectWebSocket(url);
  const enablePoll = options?.enablePoll ?? false;
  const pollIntervalMs = options?.pollIntervalMs ?? 1000;

  useEffect(() => {
    fetchSnapshot(deviceId).then((snapshot) => {
      if (snapshot.latest) setLatest(snapshot.latest);
    });
    fetchHistory(deviceId, 60).then((items) => setHistory(items.slice(-60)));
  }, [deviceId]);

  const updateLatest = useMemo(
    () =>
      throttle((payload: TelemetryPayload) => {
        setLatest(payload);
        setHistory((prev) => [...prev, payload].slice(-60));
      }, 500),
    [],
  );

  useEffect(() => {
    if (!lastMessage) return;
    const parsed = JSON.parse(lastMessage.data) as TelemetryMessage;
    if (parsed.type !== 'telemetry') return;
    if (parsed.data.device_id !== deviceId) return;
    if (parsed.data.latest) updateLatest(parsed.data.latest);
  }, [lastMessage, deviceId, updateLatest]);

  useEffect(() => {
    if (!enablePoll) return;
    const timer = window.setInterval(() => {
      fetchSnapshot(deviceId).then((snapshot) => {
        if (snapshot.latest) updateLatest(snapshot.latest);
      });
    }, pollIntervalMs);
    return () => window.clearInterval(timer);
  }, [deviceId, enablePoll, pollIntervalMs]);

  return { latest, history, readyState };
}
