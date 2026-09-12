-- Vérifie si le trigger qui déclenche l'email de notification (notify-contact-message)
-- existe bien sur la table contact_messages.
SELECT trigger_name, event_manipulation, action_statement
FROM information_schema.triggers
WHERE event_object_table = 'contact_messages';
