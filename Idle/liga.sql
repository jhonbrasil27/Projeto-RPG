CREATE TABLE standings (
 week INTEGER NOT NULL,
 player TEXT NOT NULL,
 nick TEXT NOT NULL,
 played_day INTEGER NOT NULL,
 attempts INTEGER NOT NULL,
 rev INTEGER NOT NULL,
 best INTEGER NOT NULL,
 hero INTEGER NOT NULL,
 achieved INTEGER NOT NULL,
 run TEXT NOT NULL,
 PRIMARY KEY (week,player),
 UNIQUE(week,nick)
);
--> statement-breakpoint
CREATE INDEX result_order ON standings(week,best DESC,achieved,nick);
