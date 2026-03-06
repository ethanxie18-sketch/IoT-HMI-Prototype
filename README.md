# IoT HMI Prototype (Fire Suppression Management)

This repo provides a full-stack dashboard for fire suppression monitoring.
It receives MCU telemetry (JSON), normalizes and stores data, and renders a real-time UI.

## Stack
- Frontend: React + Vite + Radix UI + Recharts
- Backend: NestJS + WebSocket + MQTT
- Database: MySQL 8
- Broker: Mosquitto (MQTT)

## Quick Start (Docker)
1) Copy env template:
   - Windows PowerShell: `Copy-Item .env.example .env`
2) Start stack:
   - PowerShell: `scripts/dev-up.ps1`
   - CMD: `scripts/dev-up.bat`
3) Open:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - Swagger: http://localhost:3000/swagger

Stop stack:
- `scripts/dev-down.ps1`

## Environment
See `.env.example`. Key settings:
- `DB_ENABLED`: set to `true` to read/write MySQL
- `MOCK_DATA`: set to `true` to generate telemetry without MCU
- `MQTT_URL`: broker URL, e.g. `mqtt://localhost:1883`

## Ports
- 5173: frontend (Vite)
- 3000: backend (NestJS)
- 1883: MQTT broker (Mosquitto)
- 3306: MySQL

## Data Flow
1) MCU publishes JSON to MQTT topic: `devices/{deviceId}/telemetry`
2) Backend subscribes, normalizes, filters, and stores
3) Backend pushes latest telemetry + alarm updates over WebSocket: `/ws`
4) Frontend renders cards + charts + alarm table

## API Endpoints (Backend)
- `GET /health`
- `GET /telemetry/snapshot?deviceId=...`
- `GET /telemetry/history?deviceId=...&limit=...`
- `GET /alarms?status=active|ack|resolved`
- `GET /alarms/rules`
- `POST /alarms/rules`
- `PATCH /alarms/:id/ack`
- `PATCH /alarms/:id/resolve`
- `POST /commands`
- `GET /commands?limit=...`
- `GET /op-logs?limit=...`

## Database
- Schema is initialized on first MySQL container start via `scripts/init-db.sql`.
- Optional seed rules: `scripts/seed-demo.sql` (apply manually if needed).

## MQTT Topics
- Telemetry: `devices/+/telemetry`
- Command: `devices/{deviceId}/command`
- Command ACK: `devices/+/command/ack`

## Notes
- If you want real MCU data, set `MOCK_DATA=false`.
- If the backend starts before MySQL is ready, restart backend container.
