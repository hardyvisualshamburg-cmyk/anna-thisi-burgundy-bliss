ALTER TABLE public.rsvps ADD COLUMN variant text NOT NULL DEFAULT 'standesamt';
DROP POLICY IF EXISTS "Guests can submit a valid RSVP" ON public.rsvps;
CREATE POLICY "Guests can submit a valid RSVP" ON public.rsvps FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 1 AND 120
  AND guests BETWEEN 1 AND 10
  AND (note IS NULL OR char_length(note) <= 1000)
  AND meal IS NULL
  AND (attending OR guests = 1)
  AND variant IN ('standesamt', 'kirche')
);