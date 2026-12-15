CREATE TABLE IF NOT EXISTS study_sessions (
 user_id TEXT NOT NULL,
 session_id TEXT NOT NULL,
 series TEXT NOT NULL CHECK(length(series) BETWEEN 1 AND 120),
 ended_at INTEGER NOT NULL CHECK(ended_at >= 0),
 minutes REAL NOT NULL CHECK(minutes > 0 AND minutes <= 1440),
 PRIMARY KEY(user_id, session_id)
);
CREATE INDEX IF NOT EXISTS study_sessions_user_date ON study_sessions(user_id, ended_at DESC);
