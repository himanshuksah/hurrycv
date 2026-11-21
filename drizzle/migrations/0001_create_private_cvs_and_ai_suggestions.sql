CREATE TABLE public.cvs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled CV',
  document JSONB NOT NULL DEFAULT '{"personal":{"fullName":"","email":"","phone":"","location":""},"summary":"","experience":[],"education":[],"skills":[],"projects":[],"certifications":[],"languages":[],"interests":[]}'::jsonb,
  selected_template TEXT NOT NULL DEFAULT 'atlas',
  completion SMALLINT NOT NULL DEFAULT 0 CHECK (completion >= 0 AND completion <= 100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cvs TO authenticated;
GRANT ALL ON public.cvs TO service_role;
ALTER TABLE public.cvs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own CVs" ON public.cvs FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE INDEX cvs_owner_updated_idx ON public.cvs (owner_id, updated_at DESC);

CREATE TABLE public.cv_ai_suggestions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  cv_id UUID NOT NULL REFERENCES public.cvs(id) ON DELETE CASCADE,
  job_description TEXT NOT NULL,
  suggestions JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cv_ai_suggestions TO authenticated;
GRANT ALL ON public.cv_ai_suggestions TO service_role;
ALTER TABLE public.cv_ai_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage their own CV suggestions" ON public.cv_ai_suggestions FOR ALL TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
CREATE INDEX cv_ai_suggestions_owner_cv_idx ON public.cv_ai_suggestions (owner_id, cv_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
CREATE TRIGGER touch_cvs_updated_at BEFORE UPDATE ON public.cvs FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER touch_cv_ai_suggestions_updated_at BEFORE UPDATE ON public.cv_ai_suggestions FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();