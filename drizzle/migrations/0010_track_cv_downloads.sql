CREATE TABLE public.cv_download_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID,
  owner_id UUID,
  template_slug TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'private',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.cv_download_events TO authenticated;
GRANT ALL ON public.cv_download_events TO service_role;
ALTER TABLE public.cv_download_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners can record and view their CV downloads" ON public.cv_download_events FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Administrators can view download events" ON public.cv_download_events FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE INDEX cv_download_events_created_idx ON public.cv_download_events (created_at DESC);
CREATE INDEX cv_download_events_template_idx ON public.cv_download_events (template_slug);