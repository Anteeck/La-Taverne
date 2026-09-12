-- Champs structurés pour la rubrique "Boisson non trouvée ?" du formulaire de contact,
-- pour que ces demandes soient exploitables sans devoir parser le texte libre.
alter table contact_messages add column if not exists drink_name text;
alter table contact_messages add column if not exists drink_country text;
alter table contact_messages add column if not exists drink_abv text;
