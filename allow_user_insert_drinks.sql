-- Permet aux utilisateurs connectés d'ajouter des bières via l'IA
CREATE POLICY "Authenticated users can insert drinks"
ON drinks FOR INSERT
TO authenticated
WITH CHECK (true);
