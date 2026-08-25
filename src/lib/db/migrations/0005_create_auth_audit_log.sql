CREATE TABLE IF NOT EXISTS auth_audit_log (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  event       text NOT NULL,
  ip_address  inet,
  user_agent  text,
  metadata    jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS auth_audit_log_user_id_idx ON auth_audit_log (user_id);
CREATE INDEX IF NOT EXISTS auth_audit_log_event_idx ON auth_audit_log (event);
