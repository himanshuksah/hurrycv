ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS plan_key TEXT NOT NULL DEFAULT 'free',
  ADD COLUMN IF NOT EXISTS plan_updated_at TIMESTAMPTZ NOT NULL DEFAULT now();

CREATE TABLE public.plan_upgrade_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL,
  requested_plan TEXT NOT NULL DEFAULT 'premium',
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.plan_upgrade_requests TO authenticated;
GRANT ALL ON public.plan_upgrade_requests TO service_role;
ALTER TABLE public.plan_upgrade_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members can view their own plan requests" ON public.plan_upgrade_requests FOR SELECT TO authenticated USING (auth.uid() = owner_id);
CREATE POLICY "Members can request Premium once pending" ON public.plan_upgrade_requests FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id AND requested_plan = 'premium' AND status = 'pending' AND reviewed_by IS NULL AND reviewed_at IS NULL);
CREATE POLICY "Administrators manage plan upgrade requests" ON public.plan_upgrade_requests FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE UNIQUE INDEX plan_upgrade_requests_one_pending_idx ON public.plan_upgrade_requests (owner_id) WHERE status = 'pending';
CREATE INDEX plan_upgrade_requests_status_created_idx ON public.plan_upgrade_requests (status, created_at DESC);