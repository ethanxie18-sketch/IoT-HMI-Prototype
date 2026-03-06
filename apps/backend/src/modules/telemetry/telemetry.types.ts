export type {
  SystemStatus,
  TelemetryMetrics,
  TelemetryPayload,
  TelemetrySnapshot,
} from '@iot-hmi/shared';

export interface TelemetryHistoryQuery {
  device_id?: string;
  limit?: number;
}
