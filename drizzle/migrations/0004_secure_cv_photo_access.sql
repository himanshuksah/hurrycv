CREATE POLICY "Users can view their own CV photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can upload their own CV photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can update their own CV photos"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
)
WITH CHECK (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

CREATE POLICY "Users can delete their own CV photos"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'cv-photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);