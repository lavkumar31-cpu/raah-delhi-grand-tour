CREATE TABLE rides (
  code TEXT PRIMARY KEY,
  route INTEGER NOT NULL, depart REAL NOT NULL,
  started INTEGER NOT NULL DEFAULT 0,
  expires INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX rides_expiry ON rides(expires);
--> statement-breakpoint
CREATE TABLE riders (
  code TEXT NOT NULL REFERENCES rides(code) ON DELETE CASCADE,
  seat INTEGER NOT NULL CHECK(seat BETWEEN 0 AND 3),
  ticket TEXT NOT NULL, seen INTEGER NOT NULL,
  name TEXT NOT NULL, bike INTEGER NOT NULL, kit INTEGER NOT NULL,
  pose TEXT,
  PRIMARY KEY(code, seat)
);
