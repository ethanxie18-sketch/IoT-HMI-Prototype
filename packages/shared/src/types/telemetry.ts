export type SystemStatus = 'normal' | 'alarm' | 'fault' | 'offline';

export interface TelemetryMetrics {
  temp_c: number;
  humidity_pct: number;
  smoke_ppm: number;
  light_lux: number;
  pressure_kpa: number;
}

export interface TelemetryPayload {
  device_id: string;
  ts: number;
  seq?: number;
  metrics: TelemetryMetrics;
  system_status: SystemStatus;
  server_ts: number;
  quality?: 'ok' | 'spike' | 'invalid';
}

export interface TelemetrySnapshot {
  device_id: string;
  latest: TelemetryPayload | null;
}
