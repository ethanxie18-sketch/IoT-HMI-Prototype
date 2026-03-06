import { Controller, Get, Query } from '@nestjs/common';
import { TelemetryService } from './telemetry.service';

@Controller('telemetry')
export class TelemetryController {
  constructor(private readonly telemetryService: TelemetryService) {}

  @Get('snapshot')
  async snapshot(@Query('deviceId') deviceId?: string) {
    return { data: await this.telemetryService.getSnapshot(deviceId) };
  }

  @Get('history')
  async history(
    @Query('deviceId') deviceId?: string,
    @Query('limit') limit?: string,
  ) {
    const id = deviceId || 'device-001';
    const parsedLimit = limit ? Number(limit) : 120;
    return { data: await this.telemetryService.getHistory(id, parsedLimit) };
  }
}
