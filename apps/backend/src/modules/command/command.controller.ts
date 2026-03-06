import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CommandService } from './command.service';

interface CommandDto {
  device_id: string;
  type: 'play_sound' | 'clear_alarm' | 'start_suppression' | 'stop_suppression';
  params?: Record<string, string | number | boolean>;
}

@Controller('commands')
export class CommandController {
  constructor(private readonly commandService: CommandService) {}

  @Post()
  send(@Body() body: CommandDto) {
    return {
      data: this.commandService.send(body.device_id, body.type, body.params),
    };
  }

  @Get()
  async list(@Query('limit') limit?: string) {
    const parsed = limit ? Number(limit) : 50;
    return { data: await this.commandService.list(parsed) };
  }
}
