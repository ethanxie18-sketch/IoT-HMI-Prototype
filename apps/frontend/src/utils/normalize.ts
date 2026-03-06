import { TelemetryPayload } from '../types/telemetry';

export function formatMetric(value: number, unit: string, digits = 1) {
  return `${value.toFixed(digits)} ${unit}`;
}

export function toChartPoint(item: TelemetryPayload) {
  const rawTs = Number(item.ts);
  const ts = rawTs < 1_000_000_000_000 ? rawTs * 1000 : rawTs;
  return {
    time: ts,
    temp_c: item.metrics.temp_c,
    humidity_pct: item.metrics.humidity_pct,
    smoke_ppm: item.metrics.smoke_ppm,
  };
}
