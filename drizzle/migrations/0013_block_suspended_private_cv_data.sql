DROP POLICY "Users manage their own CV suggestions" ON public.cv_ai_suggestions;
CREATE POLICY "Active users manage their own CV suggestions"
ON public.cv_ai_suggestions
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

DROP POLICY "Users manage their own resume imports" ON public.resume_imports;
CREATE POLICY "Active users manage their own resume imports"
ON public.resume_imports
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

DROP POLICY "Owners manage CV share recipients" ON public.cv_share_recipients;
CREATE POLICY "Active users manage their CV share recipients"
ON public.cv_share_recipients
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

DROP POLICY "Owners can record and view their CV downloads" ON public.cv_download_events;
CREATE POLICY "Active users manage their CV downloads"
ON public.cv_download_events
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

DROP POLICY "Users can view their own CV photos" ON storage.objects;
CREATE POLICY "Active users can view their own CV photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users can upload their own CV photos" ON storage.objects;
CREATE POLICY "Active users can upload their own CV photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users can update their own CV photos" ON storage.objects;
CREATE POLICY "Active users can update their own CV photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
)
WITH CHECK (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users can delete their own CV photos" ON storage.objects;
CREATE POLICY "Active users can delete their own CV photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users read their own resume files" ON storage.objects;
CREATE POLICY "Active users read their own resume files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'resume-imports'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users upload their own resume files" ON storage.objects;
CREATE POLICY "Active users upload their own resume files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'resume-imports'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users update their own resume files" ON storage.objects;
CREATE POLICY "Active users update their own resume files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'resume-imports'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
)
WITH CHECK (
  bucket_id = 'resume-imports'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);

DROP POLICY "Users delete their own resume files" ON storage.objects;
CREATE POLICY "Active users delete their own resume files"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'resume-imports'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
  AND (SELECT public.is_current_account_active())
);