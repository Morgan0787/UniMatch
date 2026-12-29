ALTER TABLE public.user_feedback
  ADD CONSTRAINT user_feedback_type_allowed
    CHECK (
      feedback_type IS NOT NULL
      AND feedback_type IN ('Suggestion', 'Bug / Problem', 'General Feedback')
    ) NOT VALID,
  ADD CONSTRAINT user_feedback_message_length
    CHECK (
      message IS NOT NULL
      AND char_length(message) BETWEEN 1 AND 4000
      AND message ~ '[^[:space:]]'
    ) NOT VALID,
  ADD CONSTRAINT user_feedback_email_shape
    CHECK (
      email IS NULL OR (
        char_length(email) <= 254
        AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
      )
    ) NOT VALID,
  ADD CONSTRAINT user_feedback_page_path_allowed
    CHECK (
      page_url IS NULL OR (
        char_length(page_url) <= 200
        AND page_url ~ '^/(?!/)([A-Za-z0-9/_-]{0,199})$'
      )
    ) NOT VALID;

CREATE OR REPLACE FUNCTION public.enforce_user_feedback_owner()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = pg_catalog
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    -- Anonymous JWTs have no email; keep guest feedback unowned.
    NEW.created_by := NULLIF(auth.jwt() ->> 'email', '');
  ELSE
    -- Preserve the original owner on updates.
    NEW.created_by := OLD.created_by;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS user_feedback_enforce_owner ON public.user_feedback;
CREATE TRIGGER user_feedback_enforce_owner
  BEFORE INSERT OR UPDATE ON public.user_feedback
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_user_feedback_owner();

-- Keep guest submissions and authenticated reads while removing anonymous reads
-- and client-side updates/deletes.
REVOKE SELECT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.user_feedback FROM PUBLIC, anon;
REVOKE UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER
  ON TABLE public.user_feedback FROM authenticated;
