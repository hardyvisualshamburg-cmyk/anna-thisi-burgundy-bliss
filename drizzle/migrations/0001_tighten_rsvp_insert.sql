DROP POLICY IF EXISTS "Guests can submit an RSVP" ON public.rsvps;
CREATE POLICY "Guests can submit a valid RSVP" ON public.rsvps FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 1 AND 120
  AND guests BETWEEN 1 AND 10
  AND (note IS NULL OR char_length(note) <= 1000)
  AND (
    (attending AND meal IN ('Fleisch','Fisch','Vegetarisch'))
    OR (NOT attending AND meal IS NULL AND guests = 1)
  )
);