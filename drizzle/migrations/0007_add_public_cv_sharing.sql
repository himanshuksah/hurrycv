ALTER TABLE public.cvs ADD COLUMN is_public BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE public.cvs ADD COLUMN share_token UUID NOT NULL DEFAULT gen_random_uuid();
CREATE UNIQUE INDEX cvs_share_token_unique_idx ON public.cvs (share_token);
CREATE INDEX cvs_public_share_token_idx ON public.cvs (share_token) WHERE is_public = true AND archived_at IS NULL;
GRANT SELECT ON public.cvs TO anon;
CREATE POLICY "Visitors can read active shared CVs" ON public.cvs FOR SELECT TO anon USING (is_public = true AND archived_at IS NULL);