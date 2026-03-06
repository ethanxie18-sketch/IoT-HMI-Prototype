import { http } from './http';
import { AlarmRecord, AlarmRule } from '../types/alarm';

export async function fetchAlarms(status?: string) {
  const query = status ? `?status=${status}` : '';
  const res = await http<{ data: AlarmRecord[] }>(`/alarms${query}`);
  return res.data;
}

export async function acknowledgeAlarm(id: string) {
  const res = await http<{ data: AlarmRecord | null }>(`/alarms/${id}/ack`, {
    method: 'PATCH',
  });
  return res.data;
}

export async function resolveAlarm(id: string) {
  const res = await http<{ data: AlarmRecord | null }>(`/alarms/${id}/resolve`, {
    method: 'PATCH',
  });
  return res.data;
}

export async function fetchRules() {
  const res = await http<{ data: AlarmRule[] }>('/alarms/rules');
  return res.data;
}
