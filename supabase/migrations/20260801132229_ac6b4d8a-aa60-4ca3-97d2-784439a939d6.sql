-- 1. Harden demo file uploads: folder + extension whitelist
DROP POLICY IF EXISTS "Anyone can upload a demo file" ON storage.objects;

CREATE POLICY "Anyone can upload a demo audio file"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (
  bucket_id = 'demos'
  AND (storage.foldername(name))[1] = 'submissions'
  AND array_length(storage.foldername(name), 1) = 1
  AND lower(storage.extension(name)) IN ('mp3', 'wav', 'aif', 'aiff', 'm4a', 'flac')
  AND length(name) <= 200
);

-- 2. Validate newsletter emails and prevent duplicates
DELETE FROM public.newsletter_subscribers a
USING public.newsletter_subscribers b
WHERE a.ctid < b.ctid AND lower(a.email) = lower(b.email);

DELETE FROM public.newsletter_subscribers
WHERE email !~ '^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$' OR length(email) > 254;

ALTER TABLE public.newsletter_subscribers
  ADD CONSTRAINT newsletter_subscribers_email_format
  CHECK (email ~ '^[^@\s]+@[^@\s.]+\.[^@\s]{2,}$' AND length(email) <= 254);

CREATE UNIQUE INDEX IF NOT EXISTS newsletter_subscribers_email_unique
  ON public.newsletter_subscribers (lower(email));