-- Make audit_logs append-only at the database level, so even a compromised
-- application connection cannot rewrite or erase the administrative history.
-- The single permitted UPDATE is the foreign key clearing actor_id
-- (ON DELETE SET NULL) when an admin account is deleted; every other column
-- must stay identical. Retention purges, if ever needed, must be run by a
-- database owner who temporarily disables these triggers.
CREATE FUNCTION audit_logs_guard() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF OLD.actor_id IS NOT NULL
       AND NEW.actor_id IS NULL
       AND (NEW.id, NEW.actor_email, NEW.action, NEW.entity_type, NEW.entity_id,
            NEW.summary, NEW.metadata, NEW.ip_hash, NEW.created_at)
           IS NOT DISTINCT FROM
           (OLD.id, OLD.actor_email, OLD.action, OLD.entity_type, OLD.entity_id,
            OLD.summary, OLD.metadata, OLD.ip_hash, OLD.created_at)
    THEN
      RETURN NEW;
    END IF;
  END IF;
  RAISE EXCEPTION 'audit_logs is append-only: % rejected', TG_OP
    USING ERRCODE = 'insufficient_privilege';
END;
$$;
--> statement-breakpoint
CREATE TRIGGER audit_logs_append_only
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION audit_logs_guard();
--> statement-breakpoint
CREATE TRIGGER audit_logs_no_truncate
  BEFORE TRUNCATE ON audit_logs
  FOR EACH STATEMENT EXECUTE FUNCTION audit_logs_guard();
