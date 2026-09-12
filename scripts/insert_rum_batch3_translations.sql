-- ============================================================
-- INSERT traductions EN pour le lot 3 de rhums (à exécuter APRÈS insert_rum_batch3.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($r$zafra master reserve$r$, $r$Panamanian aged rum by Las Cabras Distillery/SER Alcoholes del Istmo (40%). Notes of candied fruit, honey and oak. Aged 21 years in bourbon casks, rich and velvety.$r$),
  ($r$angostura white oak$r$, $r$White rum from Trinidad and Tobago by Angostura Holdings (40%). Notes of vanilla and fresh cane. Light and rounded, the house's entry-level white rum.$r$),
  ($r$barbancourt haitian proof rhum blanc$r$, $r$Haitian overproof white rum by Rhum Barbancourt/the Gardère family (55%). Notes of fresh cane, cut grass and citrus. Unaged, bolder than the classic Barbancourt Blanc.$r$),
  ($r$bundaberg overproof$r$, $r$Australian overproof rum by Bundaberg Distilling Company/Diageo (57.7%). Notes of molasses, caramel and spice. A bolder take on the traditional Australian rum, raw and powerful.$r$),
  ($r$beenleigh copper pot distilled rum$r$, $r$Australian amber rum by Beenleigh Rum Distillery/Vok Beverages (37%). Notes of molasses, vanilla and ripe fruit. Distilled since 1884, Australia's oldest still-operating distillery.$r$),
  ($r$old monk gold reserve$r$, $r$Indian amber rum by Mohan Meakin Limited (42.8%). Notes of vanilla, dried fruit and mild spice. A more refined take than the classic Old Monk, popular across the Indian subcontinent.$r$),
  ($r$mcdowell's no.1 celebration$r$, $r$Indian amber rum by United Spirits/Diageo (42.8%). Notes of vanilla, caramel and ripe fruit. One of the best-selling rums in the world by volume, produced in India.$r$),
  ($r$sailor jerry spiced navy rum$r$, $r$Navy-style spiced rum by William Grant & Sons (40%). Notes of vanilla, cinnamon and clove. Rounded and bold, inspired by legendary tattoo artist Norman "Sailor Jerry" Collins.$r$),
  ($r$captain morgan original spiced gold$r$, $r$Spiced rum by Diageo (35%). Notes of vanilla, caramel and mild spice. Light and sweet, one of the best-selling spiced rums in the world.$r$),
  ($r$havana club 3 anos$r$, $r$Cuban white rum by Havana Club International (40%). Notes of vanilla, fresh cane and citrus. Aged three years, rounder than the unaged Havana Club Blanco.$r$),
  ($r$ron pampero especial$r$, $r$Venezuelan amber rum by Industrias Pampero/Gruppo Montenegro (40%). Notes of vanilla, honey and white fruit. Light and rounded, the entry point of the Pampero house.$r$),
  ($r$rhum trois rivieres ambre$r$, $r$Agricultural amber rum AOC Martinique by Distillerie La Mauny/Campari Group (40%). Notes of vanilla, white fruit and grain. Rounded and light, distinct from the Trois Rivières Blanc.$r$),
  ($r$isautier tres vieux vo$r$, $r$Very aged rum from Réunion by Distillerie Isautier/the Isautier family (40%). Notes of dried fruit, vanilla and oak. Oak aged, rounded and balanced.$r$),
  ($r$savanna grand arome lontan$r$, $r$Grand arôme rum from Réunion by Distillerie de Savanna (40%). Intense notes of fermented fruit and spice. Traditional long fermentation, with powerful, distinctive aromas.$r$),
  ($r$charrette ambre$r$, $r$Amber rum from Réunion by Distillerie Jean Chatel/Groupe Chatel (40%). Notes of ripe fruit, vanilla and oak. Rounded and approachable, a historic brand born from a 1972 collective project.$r$),
  ($r$la favorite vsop$r$, $r$Agricultural aged rum AOC Martinique by Distillerie La Favorite/the Dormoy family (42%). Notes of dried fruit, vanilla and oak. Rounded and balanced, one of the island's smallest distilleries.$r$),
  ($r$havn georgetown$r$, $r$Belgian amber rum by HAVN Spirits (40%). Notes of molasses, vanilla and spice. A blend inspired by Guyanese Demerara rums, bottled in Brussels.$r$),
  ($r$shack pecan spiced rum$r$, $r$Belgian spiced rum by Buss Spirits (37.5%). Notes of pecan, vanilla and mild spice. Belgian blend, a milder variant of the Shack Super Spiced.$r$),
  ($r$bacardi gran reserva diez$r$, $r$Prestige aged rum from Puerto Rico by Bacardi Limited (40%). Notes of candied fruit, oak and woody spice. Aged ten years, one of the top expressions in the Bacardi range.$r$),
  ($r$rum-bar gold$r$, $r$Jamaican amber rum by Worthy Park Estate/the Clarke family (40%). Notes of ripe fruit, esters and vanilla. Pure pot still, gentler than the Rum-Bar White Overproof.$r$),
  ($r$hampden estate 8 year old$r$, $r$Jamaican aged rum by Hampden Estate/the Hussey family (46%). Smoky notes, powerful esters and ripe fruit. Pure pot still, eight years aged, very bold and distinctive.$r$),
  ($r$rhum j.m ambre$r$, $r$Agricultural amber rum AOC Martinique by Distillerie J.M/Spiribam (50%). Notes of vanilla, white fruit and grain. Aged one year in new American oak and ex-bourbon casks.$r$),
  ($r$papa's pilar blonde$r$, $r$Blonde rum by Papa's Pilar Rum Company (42%). Notes of vanilla, white fruit and honey. A solera blend of Caribbean rums lighter than the Papa's Pilar Dark, produced in Key West.$r$),
  ($r$ron millonario xo$r$, $r$Prestige Peruvian aged rum distilled by Prolisa at the Hacienda Agrícola de Chiclayo for the Italian brand Rossi &amp; Rossi (40%). Notes of candied fruit, chocolate and woody spice. The top of the Millonario range, rich and complex.$r$),
  ($r$trois rivieres cuvee de l'ocean$r$, $r$Agricultural white rum AOC Martinique by Distillerie La Mauny/Campari Group (42%). Iodized, saline notes and fresh cane. From a single seaside parcel at Anse Trabaud.$r$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'rum')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
