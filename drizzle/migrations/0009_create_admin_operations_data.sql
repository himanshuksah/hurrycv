ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS account_status TEXT NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ;

REVOKE UPDATE ON TABLE public.profiles FROM authenticated;
GRANT SELECT, INSERT ON public.profiles TO authenticated;
GRANT UPDATE (display_name, avatar_path, locale, onboarding_completed) ON public.profiles TO authenticated;

CREATE TABLE public.cv_template_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cv_template_categories TO anon;
GRANT SELECT ON public.cv_template_categories TO authenticated;
GRANT ALL ON public.cv_template_categories TO service_role;
ALTER TABLE public.cv_template_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active template categories" ON public.cv_template_categories FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Administrators manage template categories" ON public.cv_template_categories FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.cv_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  category_id UUID REFERENCES public.cv_template_categories(id) ON DELETE SET NULL,
  layout_key TEXT NOT NULL DEFAULT 'sidebar',
  accent_key TEXT NOT NULL DEFAULT 'blue',
  thumbnail_path TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  access_level TEXT NOT NULL DEFAULT 'free',
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.cv_templates TO anon;
GRANT SELECT ON public.cv_templates TO authenticated;
GRANT ALL ON public.cv_templates TO service_role;
ALTER TABLE public.cv_templates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view published templates" ON public.cv_templates FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "Administrators manage templates" ON public.cv_templates FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE UNIQUE INDEX cv_templates_single_default_idx ON public.cv_templates (is_default) WHERE is_default = true;
CREATE INDEX cv_templates_public_catalogue_idx ON public.cv_templates (is_published, is_featured DESC, created_at DESC);

CREATE TABLE public.public_page_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  page_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  is_published BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.public_page_content TO anon;
GRANT SELECT ON public.public_page_content TO authenticated;
GRANT ALL ON public.public_page_content TO service_role;
ALTER TABLE public.public_page_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view published page content" ON public.public_page_content FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "Administrators manage public page content" ON public.public_page_content FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.faq_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.faq_entries TO anon;
GRANT SELECT ON public.faq_entries TO authenticated;
GRANT ALL ON public.faq_entries TO service_role;
ALTER TABLE public.faq_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view published FAQ entries" ON public.faq_entries FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY "Administrators manage FAQ entries" ON public.faq_entries FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  handled_by UUID,
  handled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.contact_messages TO authenticated;
GRANT INSERT ON public.contact_messages TO anon;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Visitors can send contact messages" ON public.contact_messages FOR INSERT TO anon WITH CHECK (char_length(trim(sender_name)) BETWEEN 1 AND 120 AND char_length(trim(sender_email)) BETWEEN 3 AND 254 AND char_length(trim(message)) BETWEEN 1 AND 5000);
CREATE POLICY "Administrators manage contact messages" ON public.contact_messages FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX contact_messages_status_created_idx ON public.contact_messages (status, created_at DESC);

CREATE TABLE public.site_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators manage site settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.email_settings (
  setting_key TEXT PRIMARY KEY,
  enabled BOOLEAN NOT NULL DEFAULT false,
  sender_name TEXT NOT NULL DEFAULT 'HurryCV',
  reply_to_email TEXT NOT NULL DEFAULT '',
  updated_by UUID,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.email_settings TO authenticated;
GRANT ALL ON public.email_settings TO service_role;
ALTER TABLE public.email_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators manage email settings" ON public.email_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.cv_exceptional_access (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cv_id UUID NOT NULL,
  administrator_id UUID NOT NULL,
  reason TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.cv_exceptional_access TO authenticated;
GRANT ALL ON public.cv_exceptional_access TO service_role;
ALTER TABLE public.cv_exceptional_access ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators manage exceptional CV access" ON public.cv_exceptional_access FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE INDEX cv_exceptional_access_lookup_idx ON public.cv_exceptional_access (cv_id, administrator_id, expires_at DESC);

CREATE OR REPLACE FUNCTION public.validate_cv_exceptional_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF char_length(trim(NEW.reason)) < 10 THEN
    RAISE EXCEPTION 'An exceptional-access reason must be at least 10 characters.';
  END IF;
  IF NEW.expires_at <= now() THEN
    RAISE EXCEPTION 'Exceptional access must expire in the future.';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER validate_cv_exceptional_access_trigger
BEFORE INSERT OR UPDATE ON public.cv_exceptional_access
FOR EACH ROW EXECUTE FUNCTION public.validate_cv_exceptional_access();

CREATE POLICY "Administrators manage template thumbnails" ON storage.objects FOR ALL TO authenticated USING (bucket_id = 'template-thumbnails' AND public.has_role(auth.uid(), 'admin')) WITH CHECK (bucket_id = 'template-thumbnails' AND public.has_role(auth.uid(), 'admin'));

CREATE INDEX profiles_account_status_idx ON public.profiles (account_status, last_active_at DESC);
CREATE INDEX cvs_template_aggregate_idx ON public.cvs (selected_template);
CREATE INDEX resume_imports_created_idx ON public.resume_imports (created_at DESC);
CREATE INDEX faq_entries_public_idx ON public.faq_entries (is_published, sort_order);