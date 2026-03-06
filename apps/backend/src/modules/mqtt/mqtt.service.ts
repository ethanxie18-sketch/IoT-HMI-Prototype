import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { connect, MqttClient } from 'mqtt';
import { resolveCommandTopic, topicTemplates } from './mqtt.topics';

type TelemetryHandler = (payload: unknown, topic: string) => void;
type AckHandler = (payload: unknown, topic: string) => void;

@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private client: MqttClient | null = null;
  private telemetryHandlers: TelemetryHandler[] = [];
  private ackHandlers: AckHandler[] = [];

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const url = this.configService.get<string>('mqtt.url');
    const clientId = this.configService.get<string>('mqtt.clientId');
    const username = this.configService.get<string>('mqtt.username');
    const password = this.configService.get<string>('mqtt.password');
    if (!url) return;
    this.client = connect(url, { clientId, username, password });
    this.client.on('connect', () => {
      const telemetryTopic = this.configService.get<string>('mqtt.telemetryTopic');
      const ackTopic = this.configService.get<string>('mqtt.ackTopic');
      if (telemetryTopic) this.client?.subscribe(telemetryTopic);
      if (ackTopic) this.client?.subscribe(ackTopic);
    });
    this.client.on('message', (topic, payload) => {
      let parsed: unknown = payload.toString();
      try {
        parsed = JSON.parse(payload.toString());
      } catch {
        parsed = payload.toString();
      }
      if (topic.includes('telemetry')) {
        this.telemetryHandlers.forEach((handler) => handler(parsed, topic));
        return;
      }
      if (topic.includes('command/ack')) {
        this.ackHandlers.forEach((handler) => handler(parsed, topic));
      }
    });
  }

  onModuleDestroy() {
    this.client?.end(true);
  }

  publishCommand(deviceId: string, payload: unknown) {
    const template =
      this.configService.get<string>('mqtt.commandTopic') ||
      topicTemplates.command;
    const topic = resolveCommandTopic(template, deviceId);
    this.client?.publish(topic, JSON.stringify(payload));
  }

  onTelemetry(handler: TelemetryHandler) {
    this.telemetryHandlers.push(handler);
  }

  onAck(handler: AckHandler) {
    this.ackHandlers.push(handler);
  }
}
