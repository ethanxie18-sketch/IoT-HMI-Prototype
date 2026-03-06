import { Controller, Get, Query } from '@nestjs/common';
import { OpLogService } from './op-log.service';

@Controller('op-logs')
export class OpLogController {
  constructor(private readonly opLogService: OpLogService) {}

  @Get()
  async list(@Query('limit') limit?: string) {
    const parsed = limit ? Number(limit) : 50;
    return { data: await this.opLogService.list(parsed) };
  }
}
