import { useEffect, useState } from 'react';
import { fetchAlarms } from '../api/alarm';
import { getWebSocketUrl } from '../api/ws';
import { AlarmRecord } from '../types/alarm';
import { useReconnectWebSocket } from './useReconnectWebSocket';

type AlarmMessage = {
  type: 'alarm';
  data: AlarmRecord[];
};

export function useAlarmStream() {
  const [alarms, setAlarms] = useState<AlarmRecord[]>([]);
  const url = getWebSocketUrl();
  const { lastMessage } = useReconnectWebSocket(url);

  useEffect(() => {
    fetchAlarms().then(setAlarms);
  }, []);

  useEffect(() => {
    if (!lastMessage) return;
    const parsed = JSON.parse(lastMessage.data) as AlarmMessage;
    if (parsed.type !== 'alarm') return;
    if (!Array.isArray(parsed.data)) return;
    setAlarms((prev) => {
      const merged = [
        ...parsed.data,
        ...prev.filter((item) => !parsed.data.find((a) => a.id === item.id)),
      ];
      return merged.slice(0, 200);
    });
  }, [lastMessage]);

  return { alarms, setAlarms };
}
