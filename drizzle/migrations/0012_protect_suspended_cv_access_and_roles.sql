CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT _user_id = (SELECT auth.uid())
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = _user_id AND role = _role
    )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_current_account_active()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid()) AND account_status = 'active'
  )
$$;

REVOKE EXECUTE ON FUNCTION public.is_current_account_active() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_current_account_active() TO authenticated, service_role;

DROP POLICY "Users manage their own CVs" ON public.cvs;
CREATE POLICY "Active users manage their own CVs"
ON public.cvs
FOR ALL
TO authenticated
USING (
  owner_id = (SELECT auth.uid())
  AND (SELECT public.is_current_account_active())
)
WITH CHECK (
  owner_id = (SELECT auth.uid())
  AND (SELECT public.is_current_account_active())
);