export type CommandType =
  | 'play_sound'
  | 'clear_alarm'
  | 'start_suppression'
  | 'stop_suppression';
export type CommandStatus = 'pending' | 'success' | 'timeout' | 'failed';

export interface CommandRecord {
  id: string;
  device_id: string;
  type: CommandType;
  params?: Record<string, string | number | boolean>;
  status: CommandStatus;
  created_at: number;
  updated_at: number;
  message?: string;
}
