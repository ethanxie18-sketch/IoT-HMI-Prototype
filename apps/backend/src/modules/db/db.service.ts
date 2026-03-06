import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createPool, Pool } from 'mysql2/promise';

@Injectable()
export class DbService implements OnModuleInit, OnModuleDestroy {
  private pool: Pool | null = null;
  private readonly logger = new Logger(DbService.name);

  constructor(private readonly configService: ConfigService) {}

  get enabled() {
    return this.configService.get<boolean>('database.enabled') === true;
  }

  async onModuleInit() {
    if (!this.enabled) return;
    this.pool = createPool({
      host: this.configService.get<string>('database.host'),
      port: this.configService.get<number>('database.port'),
      user: this.configService.get<string>('database.user'),
      password: this.configService.get<string>('database.password'),
      database: this.configService.get<string>('database.name'),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  async onModuleDestroy() {
    if (this.pool) {
      await this.pool.end();
      this.pool = null;
    }
  }

  async query<T = any>(sql: string, params: Array<string | number | null> = []) {
    if (!this.pool) return [] as T[];
    try {
      const [rows] = await this.pool.query(sql, params);
      return rows as T[];
    } catch (error) {
      this.logger.error('Database query failed, fallback to empty result');
      this.logger.debug((error as Error).message);
      return [] as T[];
    }
  }

  async execute(sql: string, params: Array<string | number | null> = []) {
    if (!this.pool) return;
    try {
      await this.pool.execute(sql, params);
    } catch (error) {
      this.logger.error('Database execute failed, operation skipped');
      this.logger.debug((error as Error).message);
    }
  }
}

