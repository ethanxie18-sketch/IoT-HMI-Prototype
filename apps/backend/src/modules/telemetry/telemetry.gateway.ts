import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'ws';
import { AlarmService } from '../alarm/alarm.service';
import { TelemetryService } from './telemetry.service';

@WebSocketGateway({ path: '/ws' })
export class TelemetryGateway implements OnModuleInit {
  @WebSocketServer()
  server!: Server;

  constructor(
    private readonly telemetryService: TelemetryService,
    private readonly alarmService: AlarmService,
  ) {}

  onModuleInit() {
    this.telemetryService.subscribeSnapshot((snapshot) => {
      this.broadcast({ type: 'telemetry', data: snapshot });
    });
    this.alarmService.subscribe((alarms) => {
      this.broadcast({ type: 'alarm', data: alarms });
    });
  }

  private broadcast(message: unknown) {
    const payload = JSON.stringify(message);
    this.server?.clients?.forEach((client) => {
      if (client.readyState === 1) {
        client.send(payload);
      }
    });
  }
}
