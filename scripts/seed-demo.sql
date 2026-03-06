USE iot_hmi;

INSERT INTO alarm_rules (id, metric, threshold, duration_ms, recover_threshold, level, enabled, updated_at)
VALUES
  ('rule_temp_high', 'temp_c', 120, 5000, 110, 'high', 1, UNIX_TIMESTAMP() * 1000),
  ('rule_smoke_high', 'smoke_ppm', 150, 3000, 80, 'high', 1, UNIX_TIMESTAMP() * 1000),
  ('rule_humidity_low', 'humidity_pct', 20, 5000, 25, 'medium', 1, UNIX_TIMESTAMP() * 1000)
ON DUPLICATE KEY UPDATE
  threshold = VALUES(threshold),
  duration_ms = VALUES(duration_ms),
  recover_threshold = VALUES(recover_threshold),
  level = VALUES(level),
  enabled = VALUES(enabled),
  updated_at = VALUES(updated_at);
