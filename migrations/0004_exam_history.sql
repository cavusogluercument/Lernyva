CREATE TABLE IF NOT EXISTS exam_history (user_id TEXT NOT NULL, id TEXT NOT NULL, exam TEXT NOT NULL, at INTEGER NOT NULL, correct INTEGER NOT NULL CHECK(correct>=0), wrong INTEGER NOT NULL CHECK(wrong>=0), blank INTEGER NOT NULL CHECK(blank>=0), penalty REAL NOT NULL, PRIMARY KEY(user_id,id));
CREATE INDEX IF NOT EXISTS exam_history_user_at ON exam_history(user_id,at DESC);
