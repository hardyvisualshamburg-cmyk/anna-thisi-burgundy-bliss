CREATE TABLE public.rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  attending BOOLEAN NOT NULL,
  guests SMALLINT NOT NULL DEFAULT 1 CHECK (guests BETWEEN 1 AND 10),
  meal TEXT CHECK (meal IN ('Fleisch','Fisch','Vegetarisch')),
  note TEXT CHECK (char_length(note) <= 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT INSERT ON public.rsvps TO anon, authenticated;
GRANT ALL ON public.rsvps TO service_role;
ALTER TABLE public.rsvps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Guests can submit an RSVP" ON public.rsvps FOR INSERT TO anon, authenticated WITH CHECK (true);