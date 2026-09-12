-- ============================================================
-- INSERT traductions EN pour le lot 1 de whiskies (à exécuter APRÈS insert_whisky_batch3.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($w$jim beam black$w$, $w$Kentucky bourbon by Jim Beam/Suntory Global Spirits (43%). Notes of caramel, vanilla and toasted oak. Aged longer than the White Label, richer and bolder.$w$),
  ($w$jim beam devil's cut$w$, $w$Kentucky bourbon by Jim Beam/Suntory Global Spirits (45%). Intense notes of caramel, wood and vanilla. Extracted from whiskey soaked into the cask wood, more powerful and woody.$w$),
  ($w$wild turkey rare breed$w$, $w$Kentucky bourbon by Wild Turkey/Campari (58.4%). Powerful notes of caramel, spice and oak. Uncut, barrel proof, for a bold, intense profile.$w$),
  ($w$maker's mark 46$w$, $w$Kentucky bourbon by Maker's Mark/Suntory Global Spirits (47%). French oak staves added at the end of maturation, with notes of caramel, spice and vanilla. Richer than the classic Maker's Mark.$w$),
  ($w$woodford reserve double oaked$w$, $w$Kentucky bourbon by Woodford Reserve/Brown-Forman (43.2%). Double matured in fresh new oak casks, with notes of caramel, dark chocolate and spice. Richer and woodier than the classic Woodford.$w$),
  ($w$blanton's original single barrel$w$, $w$Kentucky bourbon by Blanton's/Sazerac (46.5%). Notes of caramel, candied orange and oak. An iconic single barrel, one of the most sought-after bourbons in the world.$w$),
  ($w$michter's us*1 bourbon$w$, $w$Kentucky bourbon by Michter's Distillery (45.7%). Notes of caramel, vanilla and ripe fruit. Rounded and balanced, produced in small non-chill-filtered batches.$w$),
  ($w$angel's envy bourbon$w$, $w$Kentucky bourbon by Angel's Envy/Bacardi (43.3%). Port cask finished, with notes of red berries, caramel and vanilla. Original and indulgent, a rare finish for a bourbon.$w$),
  ($w$larceny small batch$w$, $w$Kentucky bourbon by Heaven Hill (46%). Notes of honey, ripe fruit and vanilla. A wheated bourbon (wheat instead of rye), smooth and rounded.$w$),
  ($w$old grand-dad 114$w$, $w$Kentucky bourbon by Jim Beam/Suntory Global Spirits (57%). Powerful notes of spice, caramel and oak. High rye content, raw and bold.$w$),
  ($w$colonel e.h. taylor small batch$w$, $w$Kentucky bourbon by Buffalo Trace/Sazerac (50%). Notes of caramel, vanilla and woody spice. Rich and elegant, a tribute to a historic bourbon pioneer.$w$),
  ($w$weller special reserve$w$, $w$Kentucky bourbon by Buffalo Trace/Sazerac (45%). Notes of caramel, honey and ripe fruit. A smooth, rounded wheated bourbon, highly sought after by enthusiasts.$w$),
  ($w$1792 full proof$w$, $w$Kentucky bourbon by Barton 1792/Sazerac (62.5%). Intense notes of caramel, spice and oak. Bottled at entry proof, powerful and bold.$w$),
  ($w$heaven hill bottled in bond$w$, $w$Kentucky bourbon by Heaven Hill (50%). Notes of caramel, grain and oak. Classic and traditional, conforming to the historic "Bottled in Bond" standard.$w$),
  ($w$russell's reserve 10$w$, $w$Kentucky bourbon by Wild Turkey/Campari (45%). Notes of caramel, vanilla and mild spice. Rounded and balanced, the premium range signed by the Russell family.$w$),
  ($w$old forester 1920$w$, $w$Kentucky bourbon by Old Forester/Brown-Forman (57.5%). Powerful notes of caramel, cinnamon and toasted oak. Non-chill-filtered, bottled without reduction.$w$),
  ($w$high west double rye$w$, $w$American rye whiskey by High West Distillery (46%). Spicy notes of pepper, mint and citrus. A blend of two distinct ryes, lively and complex.$w$),
  ($w$michter's us*1 rye$w$, $w$American rye whiskey by Michter's Distillery (42.4%). Notes of pepper, caramel and citrus. Rounded and spicy, non-chill-filtered.$w$),
  ($w$wild turkey rye 101$w$, $w$American rye whiskey by Wild Turkey/Campari (50.5%). Spicy notes of pepper, caramel and oak. Bold and assertive, a classic American rye.$w$),
  ($w$jack daniel's gentleman jack$w$, $w$Tennessee whiskey by Jack Daniel Distillery/Brown-Forman (40%). Double charcoal-mellowed, with notes of vanilla, caramel and mellow grain. Smoother and rounder than the Old No.7.$w$),
  ($w$jack daniel's bonded$w$, $w$Tennessee whiskey by Jack Daniel Distillery/Brown-Forman (50%). Notes of caramel, vanilla and spice. Bolder than the Old No.7, conforming to the "Bottled in Bond" standard.$w$),
  ($w$george dickel rye$w$, $w$Rye whisky by George Dickel/Diageo (45%). Notes of pepper, caramel and citrus. Distilled in Indiana by MGP Ingredients, then charcoal-mellowed and bottled in Tennessee by George Dickel.$w$),
  ($w$yamazaki 12$w$, $w$Japanese single malt by Suntory (43%). Notes of candied fruit, sandalwood and honey. Rich and elegant, the world's most iconic Japanese single malt.$w$),
  ($w$hakushu 12$w$, $w$Japanese single malt by Suntory (43%). Herbal notes, green fruit and a light smokiness. Fresh and green, distilled deep in the mountains.$w$),
  ($w$suntory ao$w$, $w$World blended whisky by Suntory (43%). Notes of grain, white fruit and vanilla. A unique blend of whiskies from the world's five major producing regions (Japan, Scotland, Ireland, USA, Canada).$w$),
  ($w$nikka taketsuru pure malt$w$, $w$Japanese blended malt whisky by Nikka (43%). Notes of ripe fruit, rich malt and a light smokiness. A blend of Japanese single malts, a tribute to Nikka's founder.$w$),
  ($w$nikka miyagikyo$w$, $w$Japanese single malt by Nikka (45%). Notes of fresh fruit, honey and mellow grain. Light and fruity, distilled in Miyagikyo's redistillation stills.$w$),
  ($w$ichiro's malt & grain$w$, $w$World blended whisky by Chichibu Distillery/Venture Whisky (46.5%). Notes of ripe fruit, honey and grain. An international blend of malts and grains from several countries, signed Ichiro Akuto.$w$),
  ($w$armorik classic$w$, $w$Breton single malt by Distillerie Warenghem (46%). Notes of grain, honey and white fruit. Non-chill-filtered, one of France's very first whisky distilleries.$w$),
  ($w$rozelieures rare collection$w$, $w$Lorraine single malt by the Grallet-Dupic distillery (40%). Notes of grain, white fruit and light honey. Rounded and approachable, distilled in Lorraine on its own barley terroir.$w$),
  ($w$brenne estate cask$w$, $w$French single malt by Brenne/Maison Ferrand (40%). Notes of candied fruit, vanilla and honey. Cognac cask finished, smooth and fruity, produced in the Cognac region.$w$),
  ($w$domaine des hautes glaces moissons$w$, $w$French single malt by the Domaine des Hautes Glaces/Rémy Cointreau (42%). Notes of grain, honey and dried fruit. Distilled in the mountains from local organic grain.$w$),
  ($w$amrut peated$w$, $w$Indian single malt by Amrut Distilleries (46%). Smoky notes, tropical fruit and spice. Distilled at high altitude in Bangalore, peated and bold.$w$),
  ($w$starward two-fold$w$, $w$Australian double grain whisky by Starward Distillery (40%). Notes of red berries, vanilla and honey. Australian wine cask finished, light and fruity.$w$),
  ($w$kavalan king car conductor$w$, $w$Taiwanese single malt by Kavalan Distillery/King Car Group (46%). Notes of tropical fruit, vanilla and caramel. Rich and intense, accelerated maturation from Taiwan's warm climate.$w$),
  ($w$canadian club 12$w$, $w$Blended Canadian whisky by Canadian Club/Suntory Global Spirits (40%). Notes of grain, vanilla and light fruit. Rounded and light, one of the most exported historic Canadian whiskies.$w$),
  ($w$crown royal$w$, $w$Blended Canadian whisky by Crown Royal/Diageo (40%). Notes of ripe fruit, vanilla and mellow grain. Rounded and generous, one of the world's best-selling Canadian whiskies.$w$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'whisky')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
