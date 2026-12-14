CREATE TABLE study_groups (code TEXT PRIMARY KEY, owner TEXT NOT NULL, name TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, archived INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE study_group_members (group_code TEXT NOT NULL, user_id TEXT NOT NULL, nickname TEXT NOT NULL, joined INTEGER NOT NULL, PRIMARY KEY(group_code,user_id));
--> statement-breakpoint
CREATE TABLE study_group_goals (id TEXT PRIMARY KEY, group_code TEXT NOT NULL, title TEXT NOT NULL, target_minutes INTEGER NOT NULL, deadline TEXT NOT NULL, created INTEGER NOT NULL, closed INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE study_group_progress (goal_id TEXT NOT NULL, user_id TEXT NOT NULL, day TEXT NOT NULL, minutes INTEGER NOT NULL, PRIMARY KEY(goal_id,user_id,day));
--> statement-breakpoint
CREATE INDEX study_group_members_user ON study_group_members(user_id);
--> statement-breakpoint
CREATE INDEX study_group_goals_group ON study_group_goals(group_code);
