CREATE TABLE public.resume_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  cv_id UUID NOT NULL REFERENCES public.cvs(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'processing', 'ready', 'failed')),
  parsed_document JSONB,
  section_confidence JSONB,
  safe_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.resume_imports TO authenticated;
GRANT ALL ON public.resume_imports TO service_role;
ALTER TABLE public.resume_imports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own resume imports" ON public.resume_imports FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE INDEX resume_imports_owner_cv_created_idx ON public.resume_imports (owner_id, cv_id, created_at DESC);
CREATE TRIGGER touch_resume_imports_updated_at BEFORE UPDATE ON public.resume_imports FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE POLICY "Users upload their own resume files" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'resume-imports' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "Users read their own resume files" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'resume-imports' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "Users update their own resume files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'resume-imports' AND (storage.foldername(name))[1] = (select auth.uid()::text)) WITH CHECK (bucket_id = 'resume-imports' AND (storage.foldername(name))[1] = (select auth.uid()::text));
CREATE POLICY "Users delete their own resume files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'resume-imports' AND (storage.foldername(name))[1] = (select auth.uid()::text));