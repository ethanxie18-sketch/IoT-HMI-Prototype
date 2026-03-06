export const topicTemplates = {
  telemetry: 'devices/+/telemetry',
  command: 'devices/{deviceId}/command',
  commandAck: 'devices/+/command/ack',
};

export function resolveCommandTopic(template: string, deviceId: string) {
  return template.replace('{deviceId}', deviceId);
}
