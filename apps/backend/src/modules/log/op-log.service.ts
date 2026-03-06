import { Injectable } from '@nestjs/common';
import { DbService } from '../db/db.service';

export interface OpLogRecord {
  id: string;
  actor: string;
  action: string;
  result: 'success' | 'failed';
  message?: string;
  created_at: number;
}

type OpLogRow = {
  id: string;
  actor: string;
  action: string;
  result: 'success' | 'failed';
  message?: string | null;
  created_at: number;
};

@Injectable()
export class OpLogService {
  private records: OpLogRecord[] = [];

  constructor(private readonly dbService: DbService) {}

  add(record: Omit<OpLogRecord, 'id' | 'created_at'>) {
    const item: OpLogRecord = {
      id: `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      created_at: Date.now(),
      ...record,
    };
    this.records.unshift(item);
    this.records = this.records.slice(0, 200);
    void this.persist(item);
    return item;
  }

  async list(limit = 50) {
    if (!this.dbService.enabled) {
      return this.records.slice(0, limit);
    }
    const rows = await this.dbService.query<OpLogRow>(
      'SELECT id, actor, action, result, message, created_at FROM op_logs ORDER BY created_at DESC LIMIT ?',
      [limit],
    );
    return rows.map((row) => ({
      id: row.id,
      actor: row.actor,
      action: row.action,
      result: row.result,
      message: row.message ?? undefined,
      created_at: Number(row.created_at),
    }));
  }

  private async persist(record: OpLogRecord) {
    if (!this.dbService.enabled) return;
    await this.dbService.execute(
      'INSERT INTO op_logs (id, actor, action, result, message, created_at) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE actor = VALUES(actor), action = VALUES(action), result = VALUES(result), message = VALUES(message), created_at = VALUES(created_at)',
      [
        record.id,
        record.actor,
        record.action,
        record.result,
        record.message ?? null,
        record.created_at,
      ],
    );
  }
}
