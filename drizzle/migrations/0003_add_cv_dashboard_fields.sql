ALTER TABLE public.cvs ADD COLUMN target_country TEXT NOT NULL DEFAULT '';
ALTER TABLE public.cvs ADD COLUMN resume_convention TEXT NOT NULL DEFAULT 'standard' CHECK (resume_convention IN ('standard', 'cv', 'resume', 'biodata'));
ALTER TABLE public.cvs ADD COLUMN archived_at TIMESTAMPTZ;
CREATE INDEX cvs_owner_archive_updated_idx ON public.cvs (owner_id, archived_at, updated_at DESC);