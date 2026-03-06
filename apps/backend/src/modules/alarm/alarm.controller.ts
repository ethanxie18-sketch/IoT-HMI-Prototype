import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { OpLogService } from '../log/op-log.service';
import { AlarmService } from './alarm.service';
import { AlarmRule } from './alarm.types';

@Controller('alarms')
export class AlarmController {
  constructor(
    private readonly alarmService: AlarmService,
    private readonly opLogService: OpLogService,
  ) {}

  @Get()
  async list(@Query('status') status?: string) {
    return { data: await this.alarmService.list(status as any) };
  }

  @Post('rules')
  async updateRules(@Body() rules: AlarmRule[]) {
    this.opLogService.add({
      actor: 'admin',
      action: 'alarm:update_rules',
      result: 'success',
    });
    return { data: await this.alarmService.updateRules(rules) };
  }

  @Get('rules')
  rules() {
    return { data: this.alarmService.rulesList() };
  }

  @Patch(':id/ack')
  async acknowledge(@Param('id') id: string) {
    this.opLogService.add({
      actor: 'admin',
      action: 'alarm:ack',
      result: 'success',
      message: id,
    });
    return { data: await this.alarmService.acknowledge(id) };
  }

  @Patch(':id/resolve')
  async resolve(@Param('id') id: string) {
    this.opLogService.add({
      actor: 'admin',
      action: 'alarm:resolve',
      result: 'success',
      message: id,
    });
    return { data: await this.alarmService.resolve(id) };
  }
}
