CREATE TABLE public.cv_share_recipients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID NOT NULL REFERENCES public.cvs(id) ON DELETE CASCADE,
  owner_id UUID NOT NULL,
  recipient_email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT cv_share_recipients_email_lowercase CHECK (recipient_email = lower(recipient_email)),
  CONSTRAINT cv_share_recipients_cv_email_unique UNIQUE (cv_id, recipient_email)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cv_share_recipients TO authenticated;
GRANT ALL ON public.cv_share_recipients TO service_role;
ALTER TABLE public.cv_share_recipients ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners manage CV share recipients" ON public.cv_share_recipients FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE INDEX cv_share_recipients_cv_email_idx ON public.cv_share_recipients (cv_id, recipient_email);