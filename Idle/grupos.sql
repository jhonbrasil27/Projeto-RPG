CREATE TABLE parties (
 code TEXT PRIMARY KEY NOT NULL,
 rev INTEGER NOT NULL,
 expires INTEGER NOT NULL,
 body TEXT NOT NULL CHECK(json_valid(body))
);
--> statement-breakpoint
CREATE INDEX active_party ON parties(expires);
