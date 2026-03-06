import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  PORT: Joi.number().default(3000),
  MQTT_URL: Joi.string().default('mqtt://localhost:1883'),
  MQTT_CLIENT_ID: Joi.string().default('iot-hmi-backend'),
  MQTT_USERNAME: Joi.string().allow('').optional(),
  MQTT_PASSWORD: Joi.string().allow('').optional(),
  MQTT_TELEMETRY_TOPIC: Joi.string().default('devices/+/telemetry'),
  MQTT_COMMAND_TOPIC: Joi.string().default('devices/{deviceId}/command'),
  MQTT_ACK_TOPIC: Joi.string().default('devices/+/command/ack'),
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(3306),
  DB_USER: Joi.string().default('root'),
  DB_PASSWORD: Joi.string().allow('').default(''),
  DB_NAME: Joi.string().default('iot_hmi'),
  DB_ENABLED: Joi.boolean().truthy('true').falsy('false').default(false),
  MOCK_DATA: Joi.boolean().truthy('true').falsy('false').default(true),
});
