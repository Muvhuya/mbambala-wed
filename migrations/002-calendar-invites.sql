ALTER TABLE replies ADD COLUMN email TEXT NOT NULL DEFAULT '';

CREATE TABLE calendar_outbox (
  reply_id TEXT PRIMARY KEY REFERENCES replies(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  lease_until INTEGER NOT NULL DEFAULT 0
);

CREATE TRIGGER invite_on_create AFTER INSERT ON replies
WHEN NEW.attendance = 'accept' AND NEW.email <> ''
BEGIN
  INSERT INTO calendar_outbox(reply_id, revision) VALUES(NEW.id, NEW.revision);
END;

CREATE TRIGGER invite_on_edit AFTER UPDATE OF email, attendance ON replies
WHEN NEW.email <> OLD.email OR NEW.attendance <> OLD.attendance
BEGIN
  DELETE FROM calendar_outbox WHERE reply_id = NEW.id;
  INSERT INTO calendar_outbox(reply_id, revision)
    SELECT NEW.id, NEW.revision WHERE NEW.attendance = 'accept' AND NEW.email <> '';
END;

PRAGMA user_version = 2;
