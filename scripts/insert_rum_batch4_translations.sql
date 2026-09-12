-- ============================================================
-- INSERT traductions EN pour le lot 4 de rhums (à exécuter APRÈS insert_rum_batch4.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($r$trois rivieres finish whisky single malt$r$, $r$Agricultural amber rum AOC Martinique by Distillerie La Mauny/Campari Group (40%). Notes of dried fruit, malt and vanilla. Finished in casks that previously held Rozelieures French single malt whisky, original.$r$),
  ($r$duquesne hors d'age 10 ans$r$, $r$Agricultural aged rum AOC Martinique by Distillerie La Mauny/Campari Group (45%). Notes of ripe fruit, vanilla and oak. Aged ten years, rich and structured.$r$),
  ($r$rhum saint james royal ambre$r$, $r$Agricultural amber rum AOC Martinique by Distillerie Saint James/La Martiniquaise (40%). Notes of vanilla, white fruit and grain. Rounded and light, one of the island's oldest brands.$r$),
  ($r$karukera rhum vieux reserve speciale$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Espérance (42%). Notes of dried fruit, vanilla and oak. Oak aged, made exclusively from blue cane.$r$),
  ($r$reimonenq grande reserve 7 ans$r$, $r$Agricultural aged rum from Guadeloupe by Distillerie Reimonenq/the Reimonenq family (40%). Notes of ripe fruit, vanilla and oak. Aged seven years, a family distillery nestled at the foot of La Soufrière.$r$),
  ($r$rhum pere labat vieux$r$, $r$Agricultural aged rum from Marie-Galante by Distillerie Poisson (42%). Notes of dried fruit, vanilla and oak. Oak aged on the island of Marie-Galante.$r$),
  ($r$bielle extra vieux$r$, $r$Agricultural extra-aged rum from Marie-Galante by Distillerie Bielle (42%). Notes of candied fruit, oak and woody spice. Aged for several years, rich and structured.$r$),
  ($r$damoiseau l'experience 69$r$, $r$Overproof agricultural white rum from Guadeloupe by Distillerie Damoiseau/the Damoiseau family (69%). Notes of fresh cane, cut grass and citrus. Straight off the column still, one of the strongest rums on the market.$r$),
  ($r$longueteau genesis$r$, $r$Agricultural white rum from Guadeloupe by Distillerie Longueteau/the Longueteau family (73%, varies by batch). Notes of fresh cane and citrus. Unreduced, bottled straight off the column still.$r$),
  ($r$ron aldea$r$, $r$Honey rum from the Canary Islands by the Quevedo family/Destilerías Aldea (20%). Notes of honey, cane and mild spice. A specialty of the island of La Palma since 1936.$r$),
  ($r$ron viejo de caldas gran reserva$r$, $r$Prestige Colombian amber rum by Industria Licorera de Caldas (40%). Notes of candied fruit, honey and woody spice. A blend of older rums than the classic Viejo de Caldas.$r$),
  ($r$ron medellin anejo$r$, $r$Colombian amber rum by Fábrica de Licores de Antioquia (37.5%). Notes of vanilla, honey and ripe fruit. Rounded and approachable, produced in the Antioquia region.$r$),
  ($r$depaz plantations de la montagne pelee$r$, $r$Agricultural white rum AOC Martinique by Distillerie Depaz/Bardinet (55%). Notes of fresh cane and citrus. Distilled at the foot of Mount Pelée, raw and powerful.$r$),
  ($r$rhum hse ambre$r$, $r$Agricultural amber rum AOC Martinique by Distillerie Simon/Groupe Hayot (40%). Notes of vanilla, white fruit and grain. Rounded and light, a short spell in oak casks.$r$),
  ($r$rhum la mauny vsop reserve speciale$r$, $r$Agricultural aged rum AOC Martinique by Distillerie La Mauny/Campari Group (40%). Notes of dried fruit, vanilla and oak. Rounded and traditional, oak aged.$r$),
  ($r$el dorado 21 year old$r$, $r$Prestige Demerara rum by Demerara Distillers Ltd. (43%). Notes of candied fruit, chocolate and woody spice. A blend of rums aged up to twenty-one years, rich and refined.$r$),
  ($r$clement mahina coco$r$, $r$Agricultural rum liqueur by Habitation Clément/Groupe Bernard Hayot (18%). Notes of coconut and light vanilla. Infused into an agricultural white rum, indulgent and refreshing.$r$),
  ($r$cihuatan indigo$r$, $r$Salvadoran amber rum by Licorera Cihuatán (40%). Notes of vanilla, honey and ripe fruit. Aged eight years, the house's entry-level expression.$r$),
  ($r$naga siam edition$r$, $r$Indonesian amber rum by Naga Rum (40%). Notes of exotic fruit, honey and mild spice. Aged ten years, produced on the island of Java.$r$),
  ($r$a.h. riise non plus ultra$r$, $r$Prestige aged rum by A.H. Riise Spirits (42%). Notes of candied fruit, oak and woody spice. A rare blend of Caribbean rums, a brand descended from the former Danish West Indies.$r$),
  ($r$skipper demerara$r$, $r$Amber Demerara rum by Diamond Distillery/Demerara Distillers Ltd. (40%). Notes of vanilla, caramel and molasses. Light and rounded, an independent brand hugely popular in the Netherlands and Belgium since 1930.$r$),
  ($r$rhum bally reserve speciale$r$, $r$Agricultural white rum AOC Martinique by Distillerie Saint James/La Martiniquaise (51.5%). Notes of fresh cane and citrus. The white cuvée of the Bally brand, distinct from the aged VSOP.$r$),
  ($r$bacardi reserva ocho$r$, $r$Prestige aged rum from Puerto Rico by Bacardi Limited (40%). Notes of candied fruit, oak and woody spice. Aged eight years, one of the top expressions in the Bacardi range.$r$),
  ($r$coruba overproof$r$, $r$Jamaican overproof rum by J. Wray & Nephew/Campari Group (74%). Notes of ripe fruit, powerful esters and molasses. A raw, bolder take on the classic Coruba Dark Rum.$r$),
  ($r$angostura 1824$r$, $r$Prestige aged rum from Trinidad and Tobago by Angostura Holdings (40%). Notes of candied fruit, oak and woody spice. A blend of rums aged up to twelve years, rich and refined.$r$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'rum')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
