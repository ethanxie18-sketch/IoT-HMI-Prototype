import { Injectable, OnModuleInit } from '@nestjs/common';
import { DbService } from '../db/db.service';
import { AlarmRecord, AlarmRule, AlarmStatus } from './alarm.types';

type BreachKey = string;

type AlarmRuleRow = {
  id: string;
  metric: AlarmRule['metric'];
  threshold: number;
  duration_ms?: number | null;
  recover_threshold?: number | null;
  level: AlarmRule['level'];
  enabled: number;
};

type AlarmRow = {
  id: string;
  device_id: string;
  metric: AlarmRule['metric'];
  value: number;
  level: AlarmRule['level'];
  status: AlarmStatus;
  triggered_at: number;
  ack_at?: number | null;
  resolved_at?: number | null;
};

@Injectable()
export class AlarmService implements OnModuleInit {
  private listeners: Array<(alarms: AlarmRecord[]) => void> = [];
  private rules: AlarmRule[] = [
    {
      id: 'rule_temp_high',
      metric: 'temp_c',
      threshold: 120,
      duration_ms: 5000,
      recover_threshold: 110,
      level: 'high',
      enabled: true,
    },
    {
      id: 'rule_smoke_high',
      metric: 'smoke_ppm',
      threshold: 150,
      duration_ms: 3000,
      recover_threshold: 80,
      level: 'high',
      enabled: true,
    },
    {
      id: 'rule_humidity_low',
      metric: 'humidity_pct',
      threshold: 20,
      duration_ms: 5000,
      recover_threshold: 25,
      level: 'medium',
      enabled: true,
    },
  ];
  private alarms: AlarmRecord[] = [];
  private breaches: Map<BreachKey, number> = new Map();

  constructor(private readonly dbService: DbService) {}

  async onModuleInit() {
    if (!this.dbService.enabled) return;
    const rules = await this.dbService.query<AlarmRuleRow>(
      'SELECT id, metric, threshold, duration_ms, recover_threshold, level, enabled FROM alarm_rules',
    );
    if (rules.length > 0) {
      this.rules = rules.map((rule) => ({
        id: rule.id,
        metric: rule.metric,
        threshold: Number(rule.threshold),
        duration_ms: rule.duration_ms === null ? undefined : Number(rule.duration_ms),
        recover_threshold:
          rule.recover_threshold === null ? undefined : Number(rule.recover_threshold),
        level: rule.level,
        enabled: Boolean(rule.enabled),
      }));
    }
    const activeRows = await this.dbService.query<AlarmRow>(
      "SELECT id, device_id, metric, value, level, status, triggered_at, ack_at, resolved_at FROM alarms WHERE status != 'resolved' ORDER BY triggered_at DESC LIMIT 200",
    );
    this.alarms = activeRows.map((row) => ({
      id: row.id,
      device_id: row.device_id,
      metric: row.metric,
      value: Number(row.value),
      level: row.level,
      status: row.status,
      triggered_at: Number(row.triggered_at),
      ack_at: row.ack_at === null ? undefined : Number(row.ack_at),
      resolved_at: row.resolved_at === null ? undefined : Number(row.resolved_at),
    }));
  }

  async list(status?: AlarmStatus) {
    if (!this.dbService.enabled) {
      if (!status) return this.alarms;
      return this.alarms.filter((item) => item.status === status);
    }
    const params: Array<string | number> = [];
    let sql =
      'SELECT id, device_id, metric, value, level, status, triggered_at, ack_at, resolved_at FROM alarms';
    if (status) {
      sql += ' WHERE status = ?';
      params.push(status);
    }
    sql += ' ORDER BY triggered_at DESC LIMIT 200';
    const rows = await this.dbService.query<AlarmRow>(sql, params);
    return rows.map((row) => ({
      id: row.id,
      device_id: row.device_id,
      metric: row.metric,
      value: Number(row.value),
      level: row.level,
      status: row.status,
      triggered_at: Number(row.triggered_at),
      ack_at: row.ack_at === null ? undefined : Number(row.ack_at),
      resolved_at: row.resolved_at === null ? undefined : Number(row.resolved_at),
    }));
  }

  subscribe(listener: (alarms: AlarmRecord[]) => void) {
    this.listeners.push(listener);
  }

  rulesList() {
    return this.rules;
  }

  async updateRules(rules: AlarmRule[]) {
    this.rules = rules;
    if (this.dbService.enabled) {
      await this.persistRules(rules);
    }
    this.notify([]);
    return this.rules;
  }

  async acknowledge(id: string) {
    let alarm = this.alarms.find((item) => item.id === id);
    if (!alarm && this.dbService.enabled) {
      alarm = await this.fetchAlarmById(id);
    }
    if (!alarm || alarm.status === 'resolved') return alarm;
    alarm.status = 'ack';
    alarm.ack_at = Date.now();
    void this.persistAlarm(alarm);
    this.notify([alarm]);
    return alarm;
  }

  async resolve(id: string) {
    let alarm = this.alarms.find((item) => item.id === id);
    if (!alarm && this.dbService.enabled) {
      alarm = await this.fetchAlarmById(id);
    }
    if (!alarm) return alarm;
    alarm.status = 'resolved';
    alarm.resolved_at = Date.now();
    void this.persistAlarm(alarm);
    this.notify([alarm]);
    return alarm;
  }

  evaluate(deviceId: string, metrics: AlarmRule['metric'] extends infer T ? Record<T & string, number> : Record<string, number>) {
    const updates: AlarmRecord[] = [];
    const now = Date.now();
    this.rules
      .filter((rule) => rule.enabled)
      .forEach((rule) => {
        const value = metrics[rule.metric];
        if (value === undefined) return;
        const key = `${deviceId}_${rule.metric}`;
        const active = this.alarms.find(
          (item) =>
            item.device_id === deviceId &&
            item.metric === rule.metric &&
            item.status !== 'resolved',
        );
        if (value >= rule.threshold) {
          const firstBreach = this.breaches.get(key) ?? now;
          this.breaches.set(key, firstBreach);
          const duration = now - firstBreach;
          if (!active && (!rule.duration_ms || duration >= rule.duration_ms)) {
            const created: AlarmRecord = {
              id: `alarm_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
              device_id: deviceId,
              metric: rule.metric,
              value,
              level: rule.level,
              status: 'active',
              triggered_at: now,
            };
            this.alarms.unshift(created);
            updates.push(created);
            void this.persistAlarm(created);
          } else if (active) {
            active.value = value;
            updates.push(active);
            void this.persistAlarm(active);
          }
          return;
        }
        const recoverThreshold =
          rule.recover_threshold ?? rule.threshold * 0.9;
        if (value <= recoverThreshold) {
          this.breaches.delete(key);
          if (active && active.status !== 'resolved') {
            active.status = 'resolved';
            active.resolved_at = now;
            updates.push(active);
            void this.persistAlarm(active);
          }
        }
      });
    if (updates.length > 0) {
      this.notify(updates);
    }
    return updates;
  }

  private notify(alarms: AlarmRecord[]) {
    if (alarms.length === 0) return;
    this.listeners.forEach((listener) => listener(alarms));
  }

  private async fetchAlarmById(id: string) {
    if (!this.dbService.enabled) return undefined;
    const rows = await this.dbService.query<AlarmRow>(
      'SELECT id, device_id, metric, value, level, status, triggered_at, ack_at, resolved_at FROM alarms WHERE id = ? LIMIT 1',
      [id],
    );
    if (!rows.length) return undefined;
    const row = rows[0];
    return {
      id: row.id,
      device_id: row.device_id,
      metric: row.metric,
      value: Number(row.value),
      level: row.level,
      status: row.status,
      triggered_at: Number(row.triggered_at),
      ack_at: row.ack_at === null ? undefined : Number(row.ack_at),
      resolved_at: row.resolved_at === null ? undefined : Number(row.resolved_at),
    } as AlarmRecord;
  }

  private async persistRules(rules: AlarmRule[]) {
    await this.dbService.execute('DELETE FROM alarm_rules');
    const now = Date.now();
    for (const rule of rules) {
      await this.dbService.execute(
        'INSERT INTO alarm_rules (id, metric, threshold, duration_ms, recover_threshold, level, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [
          rule.id,
          rule.metric,
          rule.threshold,
          rule.duration_ms ?? null,
          rule.recover_threshold ?? null,
          rule.level,
          rule.enabled ? 1 : 0,
          now,
        ],
      );
    }
  }

  private async persistAlarm(alarm: AlarmRecord) {
    if (!this.dbService.enabled) return;
    await this.dbService.execute(
      'INSERT INTO alarms (id, device_id, metric, value, level, status, triggered_at, ack_at, resolved_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value), level = VALUES(level), status = VALUES(status), ack_at = VALUES(ack_at), resolved_at = VALUES(resolved_at)',
      [
        alarm.id,
        alarm.device_id,
        alarm.metric,
        alarm.value,
        alarm.level,
        alarm.status,
        alarm.triggered_at,
        alarm.ack_at ?? null,
        alarm.resolved_at ?? null,
      ],
    );
  }
}
