CREATE TABLE vaults (
 player TEXT PRIMARY KEY NOT NULL,
 alias TEXT UNIQUE NOT NULL,
 rev INTEGER NOT NULL,
 data TEXT NOT NULL CHECK(json_valid(data))
);
--> statement-breakpoint
CREATE INDEX weekly_duels ON vaults(json_extract(data,'$.duels.week'),json_extract(data,'$.duels.score') DESC);
