ALTER TABLE profiles ADD COLUMN education_level TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN institution TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN target_exam TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN daily_goal INTEGER NOT NULL DEFAULT 60;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN timezone TEXT NOT NULL DEFAULT 'Europe/Istanbul';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0;
