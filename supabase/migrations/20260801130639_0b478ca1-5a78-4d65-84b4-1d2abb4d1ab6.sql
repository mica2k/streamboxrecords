DROP POLICY IF EXISTS "Users can view their own subscription" ON public.newsletter_subscribers;
CREATE POLICY "Users can view their own subscription"
ON public.newsletter_subscribers
FOR SELECT
TO authenticated
USING (lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));