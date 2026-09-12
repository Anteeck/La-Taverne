-- Politiques d'accès pour le bucket User_Pictures

-- Upload : chaque user peut uploader dans son propre dossier (userId/...)
CREATE POLICY "Users can upload their own photos"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'User_Pictures'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Lecture publique (pour afficher les photos dans l'app)
CREATE POLICY "Public read User_Pictures"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'User_Pictures');

-- Mise à jour : l'user peut écraser sa propre photo (upsert)
CREATE POLICY "Users can update their own photos"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'User_Pictures'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Suppression : l'user peut effacer sa propre photo
CREATE POLICY "Users can delete their own photos"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'User_Pictures'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
