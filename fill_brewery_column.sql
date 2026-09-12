-- Remplit la colonne brewery pour les 692 boissons qui en étaient dépourvues.
-- 1) La grande majorité (673 lignes) : le champ brand contient déjà littéralement
--    "Brasserie X" / "Brouwerij X" / "Distillerie X" — simple copie, aucune supposition.
UPDATE drinks SET brewery = brand
WHERE brewery IS NULL AND brand ~* '^(brasserie|brouwerij|distillerie|distillery|brewery)\y';

-- 2) 3 cas où le nom réel du fabricant n'a pas pu être confirmé avec certitude
--    (Akanagi/San Foods Co., Ale De Hardy/Brasseurs du Monde, Rince Cochon Rouge/Difcom) :
--    copie du brand par sécurité, plutôt que d'inventer un nom.
UPDATE drinks SET brewery = brand
WHERE brewery IS NULL AND id IN (
  '680fe3fb-eb71-4860-8050-34c24b788454',
  'feb4073a-6e20-46e5-95f1-5972030f2d10',
  '5f36453e-af84-4011-9f99-ffd217702ebf'
);

-- 3) 16 marques commerciales identifiées individuellement (le vrai fabricant, vérifié
--    via recherche web pour les cas les moins évidents — Diplomático notamment racheté
--    par Brown-Forman en 2023).
UPDATE drinks SET brewery = 'Bacardi' WHERE id = '6c249dfc-31e5-4e21-a540-658c7b839e6c' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Alken-Maes (Heineken)' WHERE id = '30fed72a-c6be-4960-9161-f0fdea21030a' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Cooley Distillery (Beam Suntory)' WHERE id = 'dd69b369-c546-4f3a-b811-8a273a2b233e' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Destilerías Unidas / DUSA (Brown-Forman)' WHERE id = 'f299cfe5-7662-458d-b461-f1694ff66cd6' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Suntory' WHERE id = '71b31f8d-1b42-4df7-a53a-cc50bd4e6d15' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Jack Daniel Distillery (Brown-Forman)' WHERE id = '116dee50-c37e-48a3-9277-f1d06bca9145' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Midleton Distillery (Irish Distillers / Pernod Ricard)' WHERE id = 'ab1314bf-a7b5-461a-ad0e-5696e25775a9' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Diageo' WHERE id = 'c352a2c6-4dcd-4829-b5bd-82e181516641' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Anheuser-Busch InBev' WHERE id = 'f31d3b04-ee0d-4e83-8330-97144f53f119' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Anheuser-Busch InBev' WHERE id = '1c7abb79-3e67-4f57-aeab-ed328308f06d' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Maker''s Mark Distillery (Beam Suntory)' WHERE id = '34748bf6-d92a-455f-960b-68f9081147c6' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Mount Gay Distilleries (Rémy Cointreau)' WHERE id = '2f5f0b66-e415-46ac-8b17-3f2a13fd5a59' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Maison Ferrand' WHERE id = 'b6f1d74c-9c2c-4b4e-97ee-5c972cee2565' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Distillerie Clément (Groupe Bernard Hayot)' WHERE id = '161492b0-4baf-4d5b-a6e9-697c0d376d31' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Distillerie J.M (Groupe Bernard Hayot)' WHERE id = '031bd00b-4198-4803-aaf0-b6d840814301' AND brewery IS NULL;
UPDATE drinks SET brewery = 'Industrias Licoreras de Guatemala' WHERE id = 'ad494543-7253-4226-bce9-32e7df785207' AND brewery IS NULL;
