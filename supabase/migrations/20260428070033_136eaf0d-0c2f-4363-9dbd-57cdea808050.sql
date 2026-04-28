CREATE TABLE public.guards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  pin TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.guards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view guards"
  ON public.guards FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Anyone can insert guards"
  ON public.guards FOR INSERT TO anon, authenticated WITH CHECK (true);

ALTER TABLE public.visitors
  ADD COLUMN guard_id UUID REFERENCES public.guards(id) ON DELETE SET NULL,
  ADD COLUMN guard_name TEXT;

CREATE INDEX IF NOT EXISTS idx_visitors_guard_id ON public.visitors(guard_id);