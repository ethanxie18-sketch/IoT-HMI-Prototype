import { Injectable } from '@nestjs/common';
import { MqttService } from '../mqtt/mqtt.service';
import { OpLogService } from '../log/op-log.service';
import { DbService } from '../db/db.service';
import { ConfigService } from '@nestjs/config';

type CommandType = 'play_sound' | 'clear_alarm' | 'start_suppression' | 'stop_suppression';
type CommandStatus = 'pending' | 'success' | 'timeout' | 'failed';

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

type CommandRow = {
  id: string;
  device_id: string;
  type: CommandType;
  params_json?: string | null;
  status: CommandStatus;
  created_at: number;
  updated_at: number;
  message?: string | null;
};

@Injectable()
export class CommandService {
  private commands: CommandRecord[] = [];

  constructor(
    private readonly mqttService: MqttService,
    private readonly opLogService: OpLogService,
    private readonly dbService: DbService,
    private readonly configService: ConfigService,
  ) {
    this.mqttService.onAck((payload) => this.handleAck(payload));
  }

  async list(limit = 50) {
    if (!this.dbService.enabled) {
      return this.commands.slice(0, limit);
    }
    const rows = await this.dbService.query<CommandRow>(
      'SELECT id, device_id, type, params_json, status, created_at, updated_at, message FROM commands ORDER BY created_at DESC LIMIT ?',
      [limit],
    );
    return rows.map((row) => ({
      id: row.id,
      device_id: row.device_id,
      type: row.type,
      params: row.params_json ? JSON.parse(row.params_json) : undefined,
      status: row.status,
      created_at: Number(row.created_at),
      updated_at: Number(row.updated_at),
      message: row.message ?? undefined,
    }));
  }

  send(
    deviceId: string,
    type: CommandType,
    params?: Record<string, string | number | boolean>,
  ) {
    const now = Date.now();
    const record: CommandRecord = {
      id: `cmd_${now}_${Math.floor(Math.random() * 1000)}`,
      device_id: deviceId,
      type,
      params,
      status: 'pending',
      created_at: now,
      updated_at: now,
    };
    this.commands.unshift(record);
    this.commands = this.commands.slice(0, 200);
    void this.persistCommand(record);
    this.mqttService.publishCommand(deviceId, {
      id: record.id,
      type,
      params,
      ts: now,
    });
    if (this.configService.get<boolean>('mockData') === true) {
      setTimeout(() => {
        this.handleAck({ id: record.id, status: 'ok', message: 'mock ack' });
      }, 1200);
    }
    setTimeout(() => {
      if (record.status === 'pending') {
        record.status = 'timeout';
        record.updated_at = Date.now();
        void this.persistCommand(record);
        this.opLogService.add({
          actor: 'admin',
          action: `command:${type}`,
          result: 'failed',
          message: 'timeout',
        });
      }
    }, 8000);
    return record;
  }

  private handleAck(payload: unknown) {
    if (!payload || typeof payload !== 'object') return;
    const ack = payload as any;
    const record = this.commands.find((item) => item.id === ack.id);
    if (!record) return;
    record.status = ack.status === 'ok' ? 'success' : 'failed';
    record.updated_at = Date.now();
    record.message = ack.message;
    void this.persistCommand(record);
    this.opLogService.add({
      actor: 'admin',
      action: `command:${record.type}`,
      result: record.status === 'success' ? 'success' : 'failed',
      message: ack.message,
    });
  }

  private async persistCommand(record: CommandRecord) {
    if (!this.dbService.enabled) return;
    await this.dbService.execute(
      'INSERT INTO commands (id, device_id, type, params_json, status, created_at, updated_at, message) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE params_json = VALUES(params_json), status = VALUES(status), updated_at = VALUES(updated_at), message = VALUES(message)',
      [
        record.id,
        record.device_id,
        record.type,
        record.params ? JSON.stringify(record.params) : null,
        record.status,
        record.created_at,
        record.updated_at,
        record.message ?? null,
      ],
    );
  }
}
