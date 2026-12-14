CREATE TABLE personal_backup_history (
  user_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  payload TEXT NOT NULL,
  archived_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, revision)
);
--> statement-breakpoint
CREATE TRIGGER personal_backups_archive_previous
AFTER UPDATE OF payload ON personal_backups
WHEN OLD.updated <> NEW.updated
BEGIN
  INSERT OR IGNORE INTO personal_backup_history(user_id, revision, payload, archived_at)
    VALUES (OLD.user_id, OLD.updated, OLD.payload, NEW.updated);
  DELETE FROM personal_backup_history
    WHERE user_id = OLD.user_id
      AND revision NOT IN (
        SELECT revision FROM personal_backup_history
        WHERE user_id = OLD.user_id ORDER BY revision DESC LIMIT 5
      );
END;
