const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws';

export function getWebSocketUrl() {
  return wsUrl;
}
