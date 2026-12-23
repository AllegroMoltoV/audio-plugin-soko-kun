ALTER TABLE plugins ADD COLUMN inspected_day TEXT;
ALTER TABLE plugins ADD COLUMN inspection_attempt INTEGER;
UPDATE plugins SET inspected_day=(SELECT max(day) FROM download_snapshots WHERE plugin_id=plugins.id);
CREATE TABLE stats_publication(
  singleton INTEGER PRIMARY KEY CHECK(singleton=1),
  mode TEXT NOT NULL CHECK(mode IN ('local','freeze','live')),
  generation INTEGER NOT NULL DEFAULT 0,
  entries TEXT NOT NULL DEFAULT '[]' CHECK(json_valid(entries)),
  CHECK(mode!='live' OR generation>0)
);
INSERT INTO stats_publication(singleton, mode) VALUES (1,'local');
