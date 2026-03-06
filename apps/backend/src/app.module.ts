import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { envValidationSchema } from './config/env.validation';
import { configuration } from './config';
import { AlarmController } from './modules/alarm/alarm.controller';
import { AlarmService } from './modules/alarm/alarm.service';
import { CommandController } from './modules/command/command.controller';
import { CommandService } from './modules/command/command.service';
import { HealthController } from './modules/health/health.controller';
import { OpLogController } from './modules/log/op-log.controller';
import { OpLogService } from './modules/log/op-log.service';
import { MqttModule } from './modules/mqtt/mqtt.module';
import { MqttService } from './modules/mqtt/mqtt.service';
import { TelemetryController } from './modules/telemetry/telemetry.controller';
import { TelemetryGateway } from './modules/telemetry/telemetry.gateway';
import { TelemetryService } from './modules/telemetry/telemetry.service';
import { DbModule } from './modules/db/db.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      validationSchema: envValidationSchema,
    }),
    DbModule,
    MqttModule,
  ],
  controllers: [
    HealthController,
    TelemetryController,
    AlarmController,
    CommandController,
    OpLogController,
  ],
  providers: [
    TelemetryService,
    TelemetryGateway,
    AlarmService,
    CommandService,
    MqttService,
    OpLogService,
  ],
})
export class AppModule {}
