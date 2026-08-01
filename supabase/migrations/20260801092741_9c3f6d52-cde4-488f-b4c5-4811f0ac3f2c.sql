CREATE POLICY "Anyone can upload a demo file"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'demos');

ALTER TABLE public.demo_submissions
  ADD CONSTRAINT demo_submissions_lengths CHECK (
    length(artist_name) <= 120
    AND length(email) <= 255
    AND length(coalesce(real_name, '')) <= 120
    AND length(coalesce(phone, '')) <= 40
    AND length(coalesce(city, '')) <= 120
    AND length(coalesce(country, '')) <= 120
    AND length(project_title) <= 200
    AND length(coalesce(genre, '')) <= 120
    AND length(coalesce(release_status, '')) <= 40
    AND length(coalesce(release_date, '')) <= 40
    AND length(music_link) <= 500
    AND length(coalesce(extra_link, '')) <= 500
    AND length(coalesce(instagram, '')) <= 200
    AND length(coalesce(tiktok, '')) <= 200
    AND length(coalesce(audience, '')) <= 100
    AND length(coalesce(message, '')) <= 2000
  );