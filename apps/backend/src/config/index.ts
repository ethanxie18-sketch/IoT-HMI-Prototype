export const configuration = () => ({
  port: Number(process.env.PORT || 3000),
  mqtt: {
    url: process.env.MQTT_URL || 'mqtt://localhost:1883',
    clientId: process.env.MQTT_CLIENT_ID || 'iot-hmi-backend',
    username: process.env.MQTT_USERNAME || '',
    password: process.env.MQTT_PASSWORD || '',
    telemetryTopic: process.env.MQTT_TELEMETRY_TOPIC || 'devices/+/telemetry',
    commandTopic:
      process.env.MQTT_COMMAND_TOPIC || 'devices/{deviceId}/command',
    ackTopic: process.env.MQTT_ACK_TOPIC || 'devices/+/command/ack',
  },
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'iot_hmi',
    enabled: process.env.DB_ENABLED === 'true',
  },
  mockData: process.env.MOCK_DATA === 'true',
});
