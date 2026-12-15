CREATE TABLE IF NOT EXISTS study_calendars (
 user_id TEXT NOT NULL,
 exam TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK (revision > 0),
 payload TEXT NOT NULL,
 PRIMARY KEY (user_id, exam)
);
