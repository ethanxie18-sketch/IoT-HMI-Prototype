import { http } from './http';
import { TelemetryPayload } from '../types/telemetry';

export async function fetchSnapshot(deviceId?: string) {
  const query = deviceId ? `?deviceId=${deviceId}` : '';
  const res = await http<{ data: { device_id: string; latest: TelemetryPayload | null } }>(
    `/telemetry/snapshot${query}`,
  );
  return res.data;
}

export async function fetchHistory(deviceId: string, limit = 60) {
  const res = await http<{ data: TelemetryPayload[] }>(
    `/telemetry/history?deviceId=${deviceId}&limit=${limit}`,
  );
  return res.data;
}
