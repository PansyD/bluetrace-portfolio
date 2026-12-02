-- Prepared for a future server-side submission endpoint. The clipboard prototype does not write here.
CREATE TABLE IF NOT EXISTS beta_applications (
  id INTEGER PRIMARY KEY,
  contact TEXT NOT NULL CHECK (length(trim(contact)) BETWEEN 1 AND 200),
  feature_interests TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(feature_interests) AND json_type(feature_interests) = 'array'),
  other_needs TEXT NOT NULL DEFAULT '' CHECK (length(other_needs) <= 1000),
  submitted_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  source TEXT NOT NULL DEFAULT '{"entry":"checker_results","channel":null}' CHECK (json_valid(source) AND json_type(source) = 'object'),
  follow_up_status TEXT NOT NULL DEFAULT 'new',
  communication_notes TEXT NOT NULL DEFAULT ''
);
