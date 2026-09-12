-- ============================================================
-- Corrections issues du recheck officiel des 100 rhums existants (09/09/2026)
-- 4 agents parallèles, vérification brasserie/propriétaire/ABV/style sur sites officiels.
-- 9 erreurs trouvées sur 100 (91% déjà correct).
-- ============================================================

-- Kraken Black Spiced : brasserie mal attribuée (Proximo Spirits = marketeur, pas distillateur réel) ;
-- ABV 47% = conditionnement US, 40% = marché France/UE (celui pertinent pour l'app)
UPDATE drinks SET
  brewery = $r$Angostura Distillery (distillation), embouteillé et commercialisé par Proximo Spirits$r$,
  abv = 40
WHERE name = $r$Kraken Black Spiced$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Angostura Grand Reserve 1919 : date de liquidation de CL Financial corrigée (2017, pas 2022)
UPDATE drinks SET
  brewery = $r$Angostura Holdings Ltd. (majoritairement détenue par CL World Brands, filiale de CL Financial — CL Financial en liquidation judiciaire depuis le 15 septembre 2017)$r$
WHERE name = $r$Angostura Grand Reserve 1919$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Angostura Reserva : même correction de date + ABV réel 37.5% (pas 40%)
UPDATE drinks SET
  brewery = $r$Angostura Holdings Ltd. (majoritairement détenue par CL World Brands, filiale de CL Financial — CL Financial en liquidation judiciaire depuis le 15 septembre 2017)$r$,
  abv = 37.5
WHERE name = $r$Angostura Reserva$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Bumbu Original : marque détenue par Sovereign Brands (pas Pernod Ricard) ; distillerie WIRD appartient à Maison Ferrand
UPDATE drinks SET
  brewery = $r$West Indies Rum Distillery, Barbade (marque détenue par Sovereign Brands ; distillerie appartenant à Maison Ferrand)$r$
WHERE name = $r$Bumbu Original$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Rivière du Mât Grande Réserve : revendue par Quartier Français à La Martiniquaise en 2012
UPDATE drinks SET
  brewery = $r$Distillerie de Rivière du Mât (Groupe La Martiniquaise)$r$
WHERE name = $r$Rivière du Mât Grande Réserve$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Ronrico Gold : rebranding Beam Suntory → Suntory Global Spirits (avril 2024)
UPDATE drinks SET
  brewery = $r$Puerto Rico Distillers (Suntory Global Spirits)$r$
WHERE name = $r$Ronrico Gold$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Séverin Blanc : la famille Marsolle a cédé 65% à un investisseur externe (José Pirbakas) en 2014
UPDATE drinks SET
  brewery = $r$Distillerie Séverin (José Pirbakas, majoritaire à 65% depuis 2014 ; famille Marsolle minoritaire)$r$
WHERE name = $r$Séverin Blanc$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Trois Rivières Blanc Agricole : ajout explicite de Campari Group (propriétaire de BBS depuis 2019)
UPDATE drinks SET
  brewery = $r$Distillerie La Mauny (BBS, Campari Group)$r$
WHERE name = $r$Trois Rivières Blanc Agricole$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');

-- Rhum Barbancourt Blanc : ABV réel marché FR/UE = 40% (pas 43%) ; incohérence interne corrigée
-- (style_category était "Ambré" alors que c'est un rhum blanc non vieilli, cf. le type déjà en base)
UPDATE drinks SET
  abv = 40,
  style_category = $r$Blanc$r$
WHERE name = $r$Rhum Barbancourt Blanc$r$ AND world_id = (SELECT id FROM worlds WHERE slug = 'rum');
