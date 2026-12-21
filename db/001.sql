BEGIN;
CREATE TABLE IF NOT EXISTS workspace (
  id uuid PRIMARY KEY,
  name text NOT NULL
);
CREATE TABLE IF NOT EXISTS project (
  workspace_id uuid REFERENCES workspace(id),
  id text NOT NULL,
  title text NOT NULL,
  stage smallint NOT NULL CHECK (stage BETWEEN 0 AND 3),
  cost_paise bigint NOT NULL CHECK (cost_paise >= 0),
  question text NOT NULL,
  decision text NOT NULL,
  note text NOT NULL,
  PRIMARY KEY (workspace_id,id)
);
CREATE TABLE IF NOT EXISTS destination (
  workspace_id uuid NOT NULL,
  project_id text NOT NULL,
  platform text NOT NULL,
  posted boolean NOT NULL,
  PRIMARY KEY (workspace_id,project_id,platform),
  FOREIGN KEY (workspace_id,project_id) REFERENCES project(workspace_id,id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS pilot_import (
  workspace_id uuid REFERENCES workspace(id),
  digest text NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (workspace_id,digest)
);
COMMIT;
