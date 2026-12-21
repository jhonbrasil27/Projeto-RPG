CREATE TABLE seasons (
  id TEXT PRIMARY KEY NOT NULL,
  started INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE profiles (
  player TEXT PRIMARY KEY NOT NULL,
  uid TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  name_key TEXT UNIQUE NOT NULL,
  hero INTEGER NOT NULL CHECK(hero BETWEEN 0 AND 8),
  created INTEGER NOT NULL
);
