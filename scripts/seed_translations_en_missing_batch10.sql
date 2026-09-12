-- ============================================================
-- SEED translations EN — lot 10/10 (dernier lot, descriptions manquantes, 08/09/2026)
-- Traduit directement par Claude (pas d'API externe), identifié par drink_id.
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description) VALUES
  ('4f59a71d-78ae-4800-b67e-bf4e22df130e', 'en', 'The indulgent sweetness of ripe strawberry meets the herbal, subtly peppery freshness of wild thyme.'),
  ('10e371a8-9f27-4637-84ce-6c7a7df20613', 'en', 'Highland single malt by Tomatin Distillery Co. (43%). Notes of honey, sweet malt and light spice. Rounded and approachable, a historic distillery little known in France.'),
  ('448f9866-99fa-4199-84f4-1337b5d5d97a', 'en', 'Blonde beer with aromas of mild hops, sweet malt and light fruity notes.'),
  ('ad5b5d99-b4db-4747-a3cf-b1c8650a5e2f', 'en', 'Rich dark beer with aromas of caramel, dried fruit and roasted notes.'),
  ('60b10f5c-f7a7-468e-a0f6-24f5bf7cd766', 'en', 'An indulgent beer with aromas of red berries and citrus, carried by a light sweetness and a lively sparkle.'),
  ('b525fe7c-0202-458f-b3f0-1131360af8fd', 'en', 'An extremely rare beer aged in Cognac casks, it develops aromas of brandy, dried fruit, vanilla and wood, for an exceptional tasting best sipped slowly.'),
  ('98038fb5-4a6b-4e21-a222-b3e1d82391c8', 'en', 'A multigrain beer with aromas of vanilla and banana, offering a creamy texture and an elegant finish.'),
  ('20c8b8ba-a62d-4661-8d02-3a3de8dfa629', 'en', 'A powerful tripel revealing aromas of Belgian yeast, ripe banana and pepper with a honeyed finish.'),
  ('f92c70cf-a296-493e-90b0-6b7dfa068cbb', 'en', 'A dark colour with notes of cooked caramel, dried fruit and dark chocolate, balanced by a subtle bitterness.'),
  ('834da0ea-da79-4a47-8482-743d0eeffa7f', 'en', 'A golden colour revealing notes of ripe grain and citrus, rounded out with a hint of spice and a balanced bitterness.'),
  ('ea7366bd-7ddb-44dc-9731-9edc48fd5ada', 'en', 'A tripel base enriched with intense cherry flavours, offering a sweet-tangy profile and a comforting alcoholic warmth.'),
  ('beb79e4a-db7d-4f72-b77c-f7cbba03364e', 'en', 'White agricole rum AOC Martinique by Distillerie La Mauny (50%). Notes of citrus and freshly cut cane. Lively and crisp, a reference for Martinican Ti-Punch.'),
  ('0d9070df-ab13-4381-9702-da17e4aa091a', 'en', 'Blended Irish whiskey by Tullamore Distillery (40%). Notes of honey, vanilla and white fruit. Light and smooth, one of the best-selling Irish blends in the world.'),
  ('c2ab55b4-7f86-456f-acdc-d8a8994d05d9', 'en', 'Tennessee whiskey by Uncle Nearest, Inc. (50%). Rich notes of caramel, vanilla and spice. Powerful and structured, a tribute to the first recognised African American master distiller.'),
  ('0a10a980-cd82-4341-ac17-758630c157f2', 'en', 'Straight rye whiskey by WhistlePig Farm (50%). Spiced notes of maple, pepper and oak. Robust and aromatic, a Vermont rye highly prized by connoisseurs.'),
  ('e975ecab-8549-48bd-ba08-19a66280d1cd', 'en', 'Blended Scotch by Whyte and Mackay (40%). Notes of honey, malt and mellow oak. Rounded and smooth, a classic, no-frills blend.'),
  ('46e8c194-8041-43ec-ad3c-d8c2287a5810', 'en', 'Tripel from Brasserie de Brabandere (8.5%). Remarkable aromatic complexity: ripe fruit, spiced notes and expressive yeast. Full body and a smooth finish for an iconic top-fermented beer.'),
  ('e9bcfebc-74c0-411a-b92a-d9ae09b61119', 'en', 'Kentucky bourbon from Wild Turkey Distillery (50.5%). Intense notes of caramel, spice and oak. Powerful and bold, a full-bodied, high-proof bourbon.'),
  ('d0305146-faa4-46e6-9981-d91025e1b570', 'en', 'Kentucky bourbon from Wild Turkey Distillery (40.5%). Notes of vanilla, caramel and mild spice. Lighter than the 101, still generous on the palate.'),
  ('bac03423-c7a3-4d3a-8d7b-521b3fcafcd4', 'en', 'Blended Scotch by John Dewar & Sons (40%). Light notes of honey and white fruit. Smooth and fruity, very popular in France.'),
  ('ef8f3491-4c3d-4f4c-9fd5-ea73fce73ab8', 'en', 'Blended Scotch by Marie Brizard Wine & Spirits (40%). Mild notes of honey and light grain. Easy-drinking, an approachable everyday blend.'),
  ('89286b3c-f7de-40b0-84a0-beac8ae3a85e', 'en', 'Fruit beer from Brasserie de Brabandere (4.3%), originating from Belgium. Generous fresh fruit aromas for a light, thirst-quenching and approachable beer. Ideal for those who enjoy sweet, fruity flavours.'),
  ('b0ed2a20-18b9-474d-a8ad-23903fb9f5d2', 'en', 'Overproof Demerara rum from Guyana by Demerara Distillers (57%). Notes of dark molasses and charred wood. Intense and full-bodied, proofed according to Royal Navy tradition.'),
  ('4157113b-b1a7-4008-bf70-efc518c00982', 'en', 'Kentucky bourbon from Woodford Reserve Distillery (45.2%). Notes of dried fruit, vanilla and woody spice. Rich and complex, distilled on traditional pot stills.'),
  ('9c5fa479-5506-4e1d-80c0-66930662e5ff', 'en', 'Overproof white Jamaican rum by J. Wray & Nephew (63%). Raw notes of fermented cane and intense esters. Very powerful, an essential pillar of Jamaican cocktails.'),
  ('9599efd3-879d-4535-97c3-8fdcef5c5920', 'en', 'Japanese single malt by Suntory (43%). Fruity notes, honey and mizunara oak spice. Elegant and refined, Japan''s very first malt distillery.')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
