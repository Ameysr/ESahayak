-- Add tsvector column for full-text search
ALTER TABLE "buyers" ADD COLUMN "search_vector" tsvector;

-- Create function to update tsvector
CREATE OR REPLACE FUNCTION buyers_search_vector_update() RETURNS trigger AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.full_name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.email, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.notes, '')), 'C');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update tsvector on insert/update
CREATE TRIGGER buyers_search_vector_trigger
  BEFORE INSERT OR UPDATE ON "buyers"
  FOR EACH ROW
  EXECUTE FUNCTION buyers_search_vector_update();

-- Create GIN index for full-text search
CREATE INDEX buyers_search_idx ON "buyers" USING GIN (search_vector);