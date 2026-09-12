-- ============================================================
-- INSERT traductions EN pour le lot 1 de rhums (à exécuter APRÈS insert_rum_batch1.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($r$plantation xaymaca special dry$r$, $r$Jamaican rum by Long Pond &amp; Clarendon Distilleries/Maison Ferrand (43%). Notes of tropical fruit, esters and spice. Pure pot still, aged in Jamaica then finished in cognac casks in France.$r$),
  ($r$plantation stiggins' fancy pineapple$r$, $r$Flavoured rum by Maison Ferrand (40%). Notes of roasted pineapple, vanilla and exotic fruit. Victoria pineapple macerated in a blend of Barbados, Jamaica and Trinidad rums, indulgent and original.$r$),
  ($r$plantation o.f.t.d.$r$, $r$Overproof rum by Maison Ferrand (69%). Notes of scorched molasses, spice and dark fruit. A blend of Guyanese, Barbadian and Jamaican rums, built for tiki cocktails, very bold.$r$),
  ($r$plantation grande reserve$r$, $r$Amber rum by Maison Ferrand/West Indies Rum Distillery (40%). Notes of vanilla, caramel and ripe fruit. A Barbados rum finished in French cognac casks, rounded and indulgent.$r$),
  ($r$diplomatico seleccion de familia$r$, $r$Venezuelan aged rum by DUSA/Brown-Forman (43%). Notes of candied fruit, chocolate and woody spice. A rare blend of solera rums aged up to 12 years, rich and complex.$r$),
  ($r$santa teresa 1796$r$, $r$Venezuelan aged rum by the Vollmer family (40%). Notes of dried fruit, honey and tobacco. Solera-aged, rich and rounded, named after the founding year of the hacienda.$r$),
  ($r$santa teresa claro$r$, $r$Venezuelan white rum by the Vollmer family (40%). Notes of fresh cane, citrus and light vanilla. Light and rounded, charcoal filtered for clarity.$r$),
  ($r$chairman's reserve original$r$, $r$Amber rum from Saint Lucia by Saint Lucia Distillers/Groupe Bernard Hayot (40%). Notes of ripe fruit, vanilla and mild spice. A blend of pot still and column still rums, rich and balanced.$r$),
  ($r$chairman's reserve spiced$r$, $r$Spiced rum from Saint Lucia by Saint Lucia Distillers (40%). Notes of vanilla, cinnamon and tropical fruit. Local spices infused into an aged rum base, indulgent.$r$),
  ($r$english harbour sherry cask finish$r$, $r$Aged rum from Antigua by Antigua Distillery (46%). Notes of dried fruit, sherry and mild spice. Finished in casks that previously held Spanish sherry, rich and bolder than the classic English Harbour 5 Year.$r$),
  ($r$cavalier rum$r$, $r$Traditional amber rum from Antigua by Antigua Distillery (40%). Notes of molasses, vanilla and ripe fruit. Rounded and approachable, the island's most popular rum.$r$),
  ($r$plantation isle of fiji$r$, $r$Fijian amber rum by Maison Ferrand/South Pacific Distillery (40%). Notes of tropical fruit, vanilla and fresh cane. French cognac cask finished, exotic and rounded.$r$),
  ($r$cihuatan xaman xo$r$, $r$Salvadoran aged rum by Licorera Cihuatán (40%). Notes of candied fruit, coffee and woody spice. Distilled and aged in El Salvador, rich and rare on the French market.$r$),
  ($r$naga double cask$r$, $r$Indonesian amber rum by Naga Rum (40%). Notes of exotic fruit, honey and mild spice. Double matured in oak casks, produced on the island of Java.$r$),
  ($r$rhum bally reserve de la famille$r$, $r$Agricultural aged rum AOC Martinique by Distillerie Saint James/La Martiniquaise (45%). Notes of dried fruit, vanilla and oak. Rounded and structured, a historic brand now distilled at Saint James.$r$),
  ($r$rhum neisson reserve speciale$r$, $r$Agricultural aged rum AOC Martinique by Distillerie Neisson/the Neisson family (42%). Notes of ripe fruit, vanilla and mild spice. Oak aged, one of the last independent family distilleries.$r$),
  ($r$rhum clement premiere canne$r$, $r$Agricultural white rum AOC Martinique by Habitation Clément/Groupe Bernard Hayot (40%). Notes of fresh cane and citrus. A blend of several selected cane varieties, light and pure.$r$),
  ($r$hse vieux agricole vsop$r$, $r$Agricultural aged rum AOC Martinique by Distillerie Simon/Groupe Hayot (45%). Notes of dried fruit, vanilla and oak. American oak aged, rounded and balanced.$r$),
  ($r$rhum depaz vsop$r$, $r$Agricultural aged rum AOC Martinique by Distillerie Depaz/Bardinet (45%). Notes of ripe fruit, vanilla and woody spice. Aged at the foot of Mount Pelée, rich and structured.$r$),
  ($r$la favorite cœur de canne$r$, $r$Agricultural white rum AOC Martinique by Distillerie La Favorite/the Dormoy family (50%). Notes of fresh cane, citrus and spice. The distillery's flagship cuvée, one of the island's smallest.$r$),
  ($r$damoiseau vieux reserve speciale$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Damoiseau/the Damoiseau family (42%). Notes of candied fruit, vanilla and oak. Rich and rounded, one of Guadeloupe's largest distilleries.$r$),
  ($r$longueteau concerto$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Longueteau/the Longueteau family (47.9%, varies by batch). Notes of dried fruit, vanilla and oak. A cuvée from the Harmonie collection, bottled at its natural cask strength.$r$),
  ($r$rhum bologne vieux reserve speciale$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Bologne (42%). Notes of dried fruit, vanilla and oak. Aged at the foot of La Soufrière volcano, rounded and balanced.$r$),
  ($r$montebello vieux reserve speciale$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Montebello/the Marsolle family (42%). Notes of ripe fruit, vanilla and mild spice. Oak aged, a historic family distillery originally founded as Carrère.$r$),
  ($r$severin vsop$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Séverin (42%). Notes of dried fruit, vanilla and oak. Aged on site, at a distillery still powered by a working water wheel.$r$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'rum')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
