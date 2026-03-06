import { http } from './http';
import { CommandRecord } from '@iot-hmi/shared';

export async function fetchCommands(limit = 50) {
  const res = await http<{ data: CommandRecord[] }>(`/commands?limit=${limit}`);
  return res.data;
}
