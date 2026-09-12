-- ============================================================
-- INSERT traductions EN pour le lot 2 de rhums (à exécuter APRÈS insert_rum_batch2.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($r$bacardi anejo cuatro$r$, $r$Amber rum from Puerto Rico by Bacardi Limited (40%). Notes of vanilla, caramel and ripe fruit. Aged four years in American bourbon casks, rounded and approachable.$r$),
  ($r$bacardi black$r$, $r$Dark rum from Puerto Rico by Bacardi Limited (40%). Notes of molasses, burnt caramel and dried fruit. Rounded and bold, distilled and matured in heavily charred oak casks.$r$),
  ($r$appleton estate 8 year old reserve$r$, $r$Jamaican amber rum by J. Wray & Nephew/Campari Group (43%). Notes of ripe fruit, molasses and mild spice. A blend of pot still and column still rums, rich and fruity.$r$),
  ($r$ron zacapa xo$r$, $r$Guatemalan aged rum by Industrias Licoreras de Guatemala (40%). Notes of candied fruit, coffee and woody spice. Solera maturation across bourbon, oloroso and Pedro Ximénez casks, finished in cognac casks, rich and complex.$r$),
  ($r$doorly's 12$r$, $r$Aged rum from Barbados by Foursquare Rum Distillery/R.L. Seale & Co. (43%). Notes of dried fruit, vanilla and sherry. Aged twelve years, multiple award winner.$r$),
  ($r$foursquare spiced$r$, $r$Spiced rum from Barbados by Foursquare Rum Distillery/R.L. Seale & Co. (37.5%). Notes of vanilla, cinnamon and ripe fruit. Rounded and indulgent, no added colouring.$r$),
  ($r$mount gay 1703$r$, $r$Prestige extra-aged rum by Mount Gay Distilleries/Rémy Cointreau (43%). Notes of candied fruit, oak and woody spice. A blend of some of the distillery's oldest rums, named after its founding date.$r$),
  ($r$cockspur 12$r$, $r$Aged rum from Barbados distilled at West Indies Rum Distillery/Maison Ferrand for the Cockspur/Woodland Radicle brand (40%). Notes of dried fruit, vanilla and oak. Aged twelve years, the brand's premium expression.$r$),
  ($r$el dorado 15 year old special reserve$r$, $r$Aged Demerara rum by Demerara Distillers Ltd. (43%). Notes of rich molasses, candied fruit and woody spice. A blend of rums distilled in traditional wooden column stills.$r$),
  ($r$el dorado 3 year old$r$, $r$White Demerara rum by Demerara Distillers Ltd. (40%). Notes of fresh cane, light vanilla and white fruit. Charcoal filtered, light and rounded.$r$),
  ($r$havana club 7 anos$r$, $r$Cuban aged rum by Havana Club International (40%). Notes of dried fruit, tobacco and oak. Rich and bold, the house's flagship expression in the premium segment.$r$),
  ($r$havana club blanco$r$, $r$Cuban white rum by Havana Club International (40%). Notes of fresh cane, citrus and light vanilla. Light and dry, the historic base of the daiquiri and mojito.$r$),
  ($r$ron caney anejo 12$r$, $r$Cuban aged rum by Corporación Cuba Ron (40%). Notes of dried fruit, tobacco and woody spice. A brand descended from the Bacardi distillery nationalised in 1960 in Santiago de Cuba.$r$),
  ($r$brugal especial extra dry$r$, $r$Dominican extra-dry rum by Brugal & Co./The Edrington Group (40%). Notes of vanilla, citrus and fresh cane. Light and dry, hugely popular in the Dominican Republic for the Cuba Libre.$r$),
  ($r$ron barcelo dorado$r$, $r$Dominican golden rum by Ron Barceló SRL (37.5%). Notes of vanilla, honey and white fruit. Light and rounded, the house's entry-level expression.$r$),
  ($r$ron matusalem platino$r$, $r$Dominican white rum by Matusalem Rum Company/the Camp family (40%). Notes of vanilla, citrus and fresh cane. Aged then charcoal filtered to remove colour, light and rounded.$r$),
  ($r$ron millonario solera 15$r$, $r$Peruvian aged rum by Compañía Licorera de Centroamérica (40%). Notes of candied fruit, honey and mild spice. Solera-aged, rich and velvety.$r$),
  ($r$ron cartavio xo$r$, $r$Prestige Peruvian aged rum by Cartavio Rum Company (40%). Notes of dried fruit, chocolate and oak. A blend of rums aged up to 18 years, rich and complex.$r$),
  ($r$ron abuelo centuria$r$, $r$Prestige Panamanian aged rum by Varela Hermanos (40%). Notes of candied fruit, cocoa and woody spice. Double distilled in pot and column stills, rich and refined.$r$),
  ($r$malecon anejo$r$, $r$Panamanian amber rum distilled by Varela Hermanos for the Malecon/Savio Trading brand (40%). Notes of vanilla, honey and ripe fruit. Rounded and approachable, popular on the European market.$r$),
  ($r$flor de cana extra seco$r$, $r$Dry Nicaraguan white rum by Compañía Licorera de Nicaragua/the Pellas family (40%). Notes of fresh cane, citrus and light vanilla. Distilled and aged at the foot of the San Cristóbal volcano.$r$),
  ($r$ron botran blanca$r$, $r$Guatemalan white rum by Industrias Licoreras de Guatemala/the Botrán family (40%). Notes of vanilla and fresh cane. Aged then charcoal filtered, light and rounded.$r$),
  ($r$ron zacapa ambar$r$, $r$Guatemalan amber rum by Industrias Licoreras de Guatemala (40%). Notes of vanilla, honey and white fruit. A lighter, more approachable expression in the Zacapa range.$r$),
  ($r$el dorado 12 year old$r$, $r$Aged Demerara rum by Demerara Distillers Ltd. (40%). Notes of candied fruit, molasses and woody spice. Aged twelve years, one of Guyana's most recognised expressions.$r$),
  ($r$papa's pilar dark$r$, $r$Dark rum by Papa's Pilar Rum Company (43%). Notes of candied fruit, chocolate and woody spice. A solera blend of aged Caribbean rums, produced in Key West as a tribute to Hemingway.$r$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'rum')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
