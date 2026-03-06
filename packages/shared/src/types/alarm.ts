export type AlarmLevel = 'low' | 'medium' | 'high';
export type AlarmStatus = 'active' | 'ack' | 'resolved';

export interface AlarmRule {
  id: string;
  metric: 'temp_c' | 'humidity_pct' | 'smoke_ppm' | 'light_lux' | 'pressure_kpa';
  threshold: number;
  duration_ms?: number;
  recover_threshold?: number;
  level: AlarmLevel;
  enabled: boolean;
}

export interface AlarmRecord {
  id: string;
  device_id: string;
  metric: AlarmRule['metric'];
  value: number;
  level: AlarmLevel;
  status: AlarmStatus;
  triggered_at: number;
  ack_at?: number;
  resolved_at?: number;
}
