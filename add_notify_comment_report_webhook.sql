-- Déclenche notify-comment-report (email à app.lataverne@gmail.com) à chaque nouveau
-- signalement de commentaire — même mécanisme que le webhook existant sur contact_messages.
-- ATTENTION : supabase_functions.http_request N'AJOUTE JAMAIS l'en-tête Authorization tout
-- seul (vérifié sur la source de la fonction le 06/09/2026) — sans lui, notify-comment-report
-- répond 401 (visible uniquement dans l'onglet "Invocations" de la fonction, pas "Logs").
-- Avant d'exécuter ce trigger, remplace <SECRET_KEY> ci-dessous par la vraie clé, trouvable
-- dans Project Settings → API Keys → Secret keys → default (icône œil) — ne jamais la coller
-- dans un fichier versionné, colle-la uniquement ici le temps d'exécuter puis retire-la.
create trigger "comment_reports_notify"
after insert on public.comment_reports
for each row execute function supabase_functions.http_request(
  'https://lcclkidaezrpnxmbwwqe.supabase.co/functions/v1/notify-comment-report',
  'POST',
  '{"Content-type":"application/json","Authorization":"Bearer <SECRET_KEY>"}',
  '{}',
  '5000'
);
