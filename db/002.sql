-- Local upgrade from platform-only destinations. Run after 001.sql.
BEGIN;
CREATE TABLE IF NOT EXISTS brand (
  workspace_id uuid REFERENCES workspace(id),
  id text NOT NULL,
  name text NOT NULL,
  PRIMARY KEY(workspace_id,id)
);
CREATE TABLE IF NOT EXISTS channel (
  workspace_id uuid NOT NULL,
  brand_id text NOT NULL,
  id text NOT NULL,
  platform text NOT NULL,
  name text NOT NULL,
  PRIMARY KEY(workspace_id,id),
  UNIQUE(workspace_id,brand_id,id),
  FOREIGN KEY(workspace_id,brand_id) REFERENCES brand(workspace_id,id)
);
DO $$
BEGIN
  IF EXISTS (SELECT FROM pg_attribute WHERE attrelid='destination'::regclass
             AND attname='platform' AND NOT attisdropped) THEN
    INSERT INTO brand SELECT DISTINCT workspace_id,'legacy','My brand' FROM project;
    INSERT INTO channel
      SELECT b.workspace_id,b.id,p.name,p.name,p.name
      FROM brand b CROSS JOIN (VALUES ('YouTube'),('Instagram')) AS p(name)
      WHERE b.id='legacy';
    ALTER TABLE project ADD COLUMN brand_id text NOT NULL DEFAULT 'legacy';
    ALTER TABLE project ALTER COLUMN brand_id DROP DEFAULT;
    ALTER TABLE project ADD FOREIGN KEY(workspace_id,brand_id) REFERENCES brand(workspace_id,id);
    ALTER TABLE project ADD UNIQUE(workspace_id,brand_id,id);
    ALTER TABLE destination RENAME COLUMN platform TO channel_id;
    ALTER TABLE destination ADD COLUMN brand_id text NOT NULL DEFAULT 'legacy';
    ALTER TABLE destination ALTER COLUMN brand_id DROP DEFAULT;
    ALTER TABLE destination ADD FOREIGN KEY(workspace_id,brand_id,project_id)
      REFERENCES project(workspace_id,brand_id,id) ON DELETE CASCADE;
    ALTER TABLE destination ADD FOREIGN KEY(workspace_id,brand_id,channel_id)
      REFERENCES channel(workspace_id,brand_id,id);
  END IF;
END $$;
COMMIT;
