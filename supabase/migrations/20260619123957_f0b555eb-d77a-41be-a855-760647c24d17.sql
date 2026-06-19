ALTER TABLE public.visitors ADD COLUMN IF NOT EXISTS delivered_item text;
ALTER TABLE public.guards ADD COLUMN IF NOT EXISTS email text;