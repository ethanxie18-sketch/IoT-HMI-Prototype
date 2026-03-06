import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AlarmService } from '../alarm/alarm.service';
import { DbService } from '../db/db.service';
import { MqttService } from '../mqtt/mqtt.service';
import { TelemetryPayload, TelemetrySnapshot } from './telemetry.types';

type SnapshotListener = (snapshot: TelemetrySnapshot) => void;

type TelemetryRow = {
  device_id: string;
  ts: number;
  server_ts: number;
  seq?: number | null;
  temp_c: number;
  humidity_pct: number;
  smoke_ppm: number;
  light_lux: number;
  pressure_kpa: number;
  system_status: string;
  quality?: string | null;
};

@Injectable()
export class TelemetryService implements OnModuleInit {
  private snapshots: Map<string, TelemetryPayload> = new Map();
  private history: Map<string, TelemetryPayload[]> = new Map();
  private lastSeq: Map<string, number> = new Map();
  private lastTs: Map<string, number> = new Map();
  private snapshotListeners: SnapshotListener[] = [];
  private sampleBuckets: Map<
    string,
    {
      lastPayload: TelemetryPayload | null;
      status: TelemetryPayload['system_status'];
      quality: TelemetryPayload['quality'];
    }
  > = new Map();
  private readonly sampleIntervalMs = 1000;
  private readonly historyLimit = 60;
  private mockIndex = 0;
  private readonly mockCycle: TelemetryPayload['system_status'][] = [
    'normal',
    'alarm',
    'fault',
    'offline',
  ];
  private readonly mockHoldSamples = 8;

  constructor(
    private readonly mqttService: MqttService,
    private readonly alarmService: AlarmService,
    private readonly configService: ConfigService,
    private readonly dbService: DbService,
  ) {}

  onModuleInit() {
    this.mqttService.onTelemetry((payload) => this.ingest(payload));
    const mock = this.configService.get<boolean>('mockData');
    if (mock) {
      setInterval(() => {
        const fake = this.buildMockPayload();
        this.ingest(fake);
      }, 1000);
    }
    setInterval(() => {
      this.flushSamples();
    }, this.sampleIntervalMs);
  }

  subscribeSnapshot(listener: SnapshotListener) {
    this.snapshotListeners.push(listener);
  }

  async getSnapshot(deviceId?: string) {
    if (deviceId) {
      const cached = this.snapshots.get(deviceId) || null;
      if (cached || !this.dbService.enabled) {
        return { device_id: deviceId, latest: cached };
      }
      const latest = await this.fetchLatestFromDb(deviceId);
      return { device_id: deviceId, latest };
    }
    return Array.from(this.snapshots.keys()).map((id) => ({
      device_id: id,
      latest: this.snapshots.get(id) || null,
    }));
  }

  async getHistory(deviceId: string, limit = 120) {
    const list = this.history.get(deviceId) || [];
    return [...list].sort((a, b) => a.ts - b.ts).slice(-limit);
  }

  ingest(raw: unknown) {
    const normalized = this.normalize(raw);
    if (!normalized) return;
    const { device_id, ts, seq } = normalized;
    const lastSeq = this.lastSeq.get(device_id);
    if (seq !== undefined && lastSeq !== undefined && seq <= lastSeq) return;
    const lastTs = this.lastTs.get(device_id);
    if (lastTs !== undefined && ts <= lastTs - 5000) return;
    this.lastSeq.set(device_id, seq ?? lastSeq ?? 0);
    this.lastTs.set(device_id, ts);
    this.addSample(normalized);
    void this.persistTelemetry(normalized);
  }

  private async fetchLatestFromDb(deviceId: string) {
    const rows = await this.dbService.query<TelemetryRow>(
      'SELECT device_id, ts, server_ts, seq, temp_c, humidity_pct, smoke_ppm, light_lux, pressure_kpa, system_status, quality FROM telemetry WHERE device_id = ? ORDER BY ts DESC LIMIT 1',
      [deviceId],
    );
    if (!rows.length) return null;
    return this.mapRow(rows[0]);
  }

  private mapRow(row: TelemetryRow): TelemetryPayload {
    return {
      device_id: row.device_id,
      ts: Number(row.ts),
      seq: row.seq === null ? undefined : Number(row.seq),
      metrics: {
        temp_c: Number(row.temp_c),
        humidity_pct: Number(row.humidity_pct),
        smoke_ppm: Number(row.smoke_ppm),
        light_lux: Number(row.light_lux),
        pressure_kpa: Number(row.pressure_kpa),
      },
      system_status: (row.system_status || 'normal') as TelemetryPayload['system_status'],
      server_ts: Number(row.server_ts),
      quality: (row.quality || 'ok') as TelemetryPayload['quality'],
    };
  }

  private addSample(payload: TelemetryPayload) {
    const bucket = this.sampleBuckets.get(payload.device_id) || {
      lastPayload: null,
      status: payload.system_status,
      quality: payload.quality ?? 'ok',
    };
    bucket.lastPayload = payload;
    bucket.status = this.mergeStatus(bucket.status, payload.system_status);
    bucket.quality =
      bucket.quality === 'spike' || payload.quality === 'spike' ? 'spike' : 'ok';
    this.sampleBuckets.set(payload.device_id, bucket);
  }

  private flushSamples() {
    if (this.sampleBuckets.size === 0) return;
    const now = Date.now();
    this.sampleBuckets.forEach((bucket, deviceId) => {
      if (!bucket.lastPayload) return;
      const sampled: TelemetryPayload = {
        ...bucket.lastPayload,
        system_status: bucket.status,
        server_ts: now,
        quality: bucket.quality,
      };
      this.snapshots.set(deviceId, sampled);
      const list = this.history.get(deviceId) || [];
      list.push(sampled);
      this.history.set(deviceId, list.slice(-this.historyLimit));
      this.snapshotListeners.forEach((listener) =>
        listener({ device_id: deviceId, latest: sampled }),
      );
      this.alarmService.evaluate(deviceId, sampled.metrics);
    });
    this.sampleBuckets.clear();
  }

  private mergeStatus(
    current: TelemetryPayload['system_status'],
    incoming: TelemetryPayload['system_status'],
  ) {
    const priority: Record<TelemetryPayload['system_status'], number> = {
      alarm: 3,
      fault: 2,
      offline: 1,
      normal: 0,
    };
    return priority[incoming] > priority[current] ? incoming : current;
  }

  private async persistTelemetry(payload: TelemetryPayload) {
    if (!this.dbService.enabled) return;
    const now = Date.now();
    await this.dbService.execute(
      'INSERT INTO devices (id, created_at, updated_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE updated_at = VALUES(updated_at)',
      [payload.device_id, now, now],
    );
    await this.dbService.execute(
      'INSERT INTO telemetry (device_id, ts, server_ts, seq, temp_c, humidity_pct, smoke_ppm, light_lux, pressure_kpa, system_status, quality) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        payload.device_id,
        payload.ts,
        payload.server_ts,
        payload.seq ?? null,
        payload.metrics.temp_c,
        payload.metrics.humidity_pct,
        payload.metrics.smoke_ppm,
        payload.metrics.light_lux,
        payload.metrics.pressure_kpa,
        payload.system_status,
        payload.quality ?? 'ok',
      ],
    );
  }

  private normalize(raw: unknown): TelemetryPayload | null {
    if (!raw || typeof raw !== 'object') return null;
    const payload = raw as any;
    const device_id = payload.device_id || payload.deviceId || payload.id || 'device-001';
    let ts = Number(payload.ts || payload.timestamp || Date.now());
    if (ts < 1_000_000_000_000) ts *= 1000;
    const seq = payload.seq !== undefined ? Number(payload.seq) : undefined;
    const metricsRaw = payload.metrics || payload;
    const temp = Number(metricsRaw.temp_c ?? metricsRaw.temp ?? metricsRaw.temperature);
    const humidity = Number(metricsRaw.humidity_pct ?? metricsRaw.humidity);
    const smoke = Number(metricsRaw.smoke_ppm ?? metricsRaw.smoke);
    const light = Number(metricsRaw.light_lux ?? metricsRaw.light);
    const pressure = Number(metricsRaw.pressure_kpa ?? metricsRaw.pressure ?? 101.3);
    if ([temp, humidity, smoke, light, pressure].some((v) => Number.isNaN(v))) {
      return null;
    }
    if (temp < -40 || temp > 300) return null;
    if (humidity < 0 || humidity > 100) return null;
    if (smoke < 0 || smoke > 5000) return null;
    if (light < 0 || light > 200000) return null;
    if (pressure < 60 || pressure > 140) return null;
    const system_status =
      payload.system_status || payload.status || payload.systemStatus || 'normal';
    const server_ts = Date.now();
    const last = this.snapshots.get(device_id);
    let quality: TelemetryPayload['quality'] = 'ok';
    if (last) {
      const tempJump = Math.abs(last.metrics.temp_c - temp);
      if (tempJump > 30) quality = 'spike';
    }
    return {
      device_id,
      ts,
      seq,
      metrics: {
        temp_c: temp,
        humidity_pct: humidity,
        smoke_ppm: smoke,
        light_lux: light,
        pressure_kpa: pressure,
      },
      system_status,
      server_ts,
      quality,
    };
  }

  private buildMockPayload() {
    const cycleIndex = Math.floor(this.mockIndex / this.mockHoldSamples);
    const status =
      this.mockCycle[cycleIndex % this.mockCycle.length] || 'normal';
    const phase = this.mockIndex % this.mockHoldSamples;
    const drift = phase / this.mockHoldSamples;
    let baseTemp = 70;
    let smoke = 40;
    if (status === 'alarm') {
      baseTemp = 110 + drift * 30;
      smoke = 180 + drift * 80;
    } else if (status === 'fault') {
      baseTemp = 55 + drift * 5;
      smoke = 30 + drift * 20;
    } else if (status === 'offline') {
      baseTemp = 60;
      smoke = 15;
    } else {
      baseTemp = 70 + drift * 10;
      smoke = 40 + drift * 20;
    }
    this.mockIndex += 1;
    return {
      device_id: 'device-001',
      ts: Date.now(),
      seq: Math.floor(Math.random() * 100000),
      metrics: {
        temp_c: baseTemp,
        humidity_pct: 35 + drift * 5,
        smoke_ppm: smoke,
        light_lux: 220 + drift * 30,
        pressure_kpa: 100 + drift * 1.5,
      },
      system_status: status,
    };
  }
}
