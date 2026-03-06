CREATE DATABASE IF NOT EXISTS iot_hmi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE iot_hmi;

CREATE TABLE IF NOT EXISTS devices (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(128) NULL,
  location VARCHAR(255) NULL,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS telemetry (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  device_id VARCHAR(64) NOT NULL,
  ts BIGINT NOT NULL,
  server_ts BIGINT NOT NULL,
  seq INT NULL,
  temp_c DOUBLE NOT NULL,
  humidity_pct DOUBLE NOT NULL,
  smoke_ppm DOUBLE NOT NULL,
  light_lux DOUBLE NOT NULL,
  pressure_kpa DOUBLE NOT NULL,
  system_status VARCHAR(16) NOT NULL,
  quality VARCHAR(16) NULL,
  INDEX idx_device_ts (device_id, ts),
  INDEX idx_server_ts (server_ts)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS alarm_rules (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  metric VARCHAR(32) NOT NULL,
  threshold DOUBLE NOT NULL,
  duration_ms INT NULL,
  recover_threshold DOUBLE NULL,
  level VARCHAR(16) NOT NULL,
  enabled TINYINT(1) NOT NULL,
  updated_at BIGINT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS alarms (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  device_id VARCHAR(64) NOT NULL,
  metric VARCHAR(32) NOT NULL,
  value DOUBLE NOT NULL,
  level VARCHAR(16) NOT NULL,
  status VARCHAR(16) NOT NULL,
  triggered_at BIGINT NOT NULL,
  ack_at BIGINT NULL,
  resolved_at BIGINT NULL,
  INDEX idx_alarm_device (device_id, status),
  INDEX idx_alarm_time (triggered_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS commands (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  device_id VARCHAR(64) NOT NULL,
  type VARCHAR(32) NOT NULL,
  params_json TEXT NULL,
  status VARCHAR(16) NOT NULL,
  created_at BIGINT NOT NULL,
  updated_at BIGINT NOT NULL,
  message TEXT NULL,
  INDEX idx_cmd_device (device_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS op_logs (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  actor VARCHAR(64) NOT NULL,
  action VARCHAR(64) NOT NULL,
  result VARCHAR(16) NOT NULL,
  message TEXT NULL,
  created_at BIGINT NOT NULL,
  INDEX idx_oplog_time (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
