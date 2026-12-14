CREATE TABLE profiles (user_id TEXT PRIMARY KEY, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, opt INTEGER NOT NULL DEFAULT 0, week TEXT NOT NULL DEFAULT '', score INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE friendships (sender TEXT NOT NULL, receiver TEXT NOT NULL, accepted INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(sender,receiver));
--> statement-breakpoint
CREATE TABLE rooms (code TEXT PRIMARY KEY, owner TEXT NOT NULL, guest TEXT, name TEXT NOT NULL, scene TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE signals (id INTEGER PRIMARY KEY AUTOINCREMENT, room TEXT NOT NULL, sender TEXT NOT NULL, kind TEXT NOT NULL, payload TEXT NOT NULL, created INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX signals_room_id ON signals(room,id);
