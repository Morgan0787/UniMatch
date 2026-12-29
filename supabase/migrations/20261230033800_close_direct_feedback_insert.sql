-- Close direct client INSERTs to public.user_feedback.
-- All anonymous and authenticated submissions now go through the rate-limited submit-feedback Edge Function.

DROP POLICY IF EXISTS "Anyone can submit feedback" ON public.user_feedback;
REVOKE INSERT ON TABLE public.user_feedback FROM PUBLIC, anon, authenticated;
