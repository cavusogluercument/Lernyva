CREATE TABLE IF NOT EXISTS exam_review_events (user_id TEXT NOT NULL, id TEXT NOT NULL, question_id TEXT NOT NULL, correct INTEGER NOT NULL CHECK(correct IN (0,1)), at INTEGER NOT NULL, PRIMARY KEY(user_id,id));
CREATE INDEX IF NOT EXISTS exam_review_user_at ON exam_review_events(user_id,at,id);
