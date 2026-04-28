
CREATE TABLE public.visitors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  id_number TEXT,
  phone TEXT,
  visiting_type TEXT NOT NULL DEFAULT 'Student',
  person_name TEXT,
  class_role TEXT,
  purpose TEXT NOT NULL DEFAULT 'Parent visit',
  entered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  left_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'inside',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view visitors"
  ON public.visitors FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert visitors"
  ON public.visitors FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can update visitors"
  ON public.visitors FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE INDEX idx_visitors_entered_at ON public.visitors (entered_at DESC);
CREATE INDEX idx_visitors_status ON public.visitors (status);

ALTER PUBLICATION supabase_realtime ADD TABLE public.visitors;
ALTER TABLE public.visitors REPLICA IDENTITY FULL;
