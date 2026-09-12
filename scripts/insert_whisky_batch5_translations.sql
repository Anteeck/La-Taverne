-- ============================================================
-- INSERT traductions EN pour le lot 1 de whiskies (à exécuter APRÈS insert_whisky_batch5.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($w$four roses single barrel$w$, $w$Kentucky bourbon by Four Roses/Kirin (50%). Notes of ripe fruit, caramel and spice. From a single barrel, richer and more intense than the Small Batch.$w$),
  ($w$elijah craig barrel proof$w$, $w$Kentucky bourbon by Heaven Hill (approx. 65%, varies by batch). Powerful notes of caramel, oak and spice. Barrel proof, unreduced, bottled in numbered batches.$w$),
  ($w$old overholt straight rye$w$, $w$American rye whiskey by Jim Beam/Suntory Global Spirits (43%). Notes of pepper, grain and light fruit. One of the oldest ryes still produced in the United States, non-chill-filtered since its 2020 reformulation.$w$),
  ($w$templeton rye$w$, $w$American rye whiskey by Templeton Rye Spirits (40%). Notes of pepper, caramel and ripe fruit. A recipe inspired by a Prohibition-era bootleg whiskey from Iowa.$w$),
  ($w$whistlepig 15 straight rye$w$, $w$American rye whiskey by WhistlePig Farm Distillery (46%). Notes of pepper, caramel and dried fruit. Richer and more mature than the WhistlePig 10 Year Old, distilled in Vermont.$w$),
  ($w$sazerac 18$w$, $w$American rye whiskey by Buffalo Trace/Sazerac Company (45%). Notes of dried fruit, woody spice and mint. Rich and rare, a highly sought-after annual release.$w$),
  ($w$booker's bourbon$w$, $w$Kentucky bourbon by Jim Beam/Suntory Global Spirits (approx. 63%, varies by batch). Intense notes of caramel, vanilla and oak. Barrel proof, unfiltered, bottled without reduction.$w$),
  ($w$basil hayden's dark rye$w$, $w$Rye whiskey blend by Jim Beam/Suntory Global Spirits (40%). Notes of dried fruit, port and spice. Finished with a touch of port-style aged whiskey, original and indulgent.$w$),
  ($w$willett pot still reserve$w$, $w$Kentucky bourbon by Kentucky Bourbon Distillers/Willett (47%). Notes of caramel, honey and ripe fruit. Rounded and approachable, distilled in a traditional pot still.$w$),
  ($w$woodford reserve rye$w$, $w$American rye whiskey by Woodford Reserve/Brown-Forman (45.2%). Notes of pepper, caramel and citrus. Lively and spicy, distilled in the same copper stills as Woodford's bourbon.$w$),
  ($w$nikka coffey malt$w$, $w$Japanese single malt by Nikka/Asahi Group (45%). Notes of tropical fruit, vanilla and mellow grain. Distilled in a Coffey column still rather than a traditional pot still, fruity and original.$w$),
  ($w$suntory kakubin$w$, $w$Japanese blended whisky by Suntory (40%). Notes of grain, white fruit and a light smokiness. Light and affordable, Japan's best-selling blend since 1937.$w$),
  ($w$mars tsunuki$w$, $w$Japanese single malt by Mars Tsunuki Distillery/Hombo Shuzo (50%). Notes of ripe fruit, honey and mild spice. Distilled on the Satsuma Peninsula, Mars Shinshu's sister distillery.$w$),
  ($w$fuji sanroku$w$, $w$Japanese blended whisky by Fuji Gotemba Distillery/Kirin (50%). Notes of ripe fruit, grain and vanilla. Rich and rounded, distilled at the foot of Mount Fuji.$w$),
  ($w$akashi white oak$w$, $w$Japanese blended whisky by White Oak Distillery/Eigashima Shuzo (40%). Notes of grain, white fruit and light honey. Light and affordable, made by one of Japan's smallest distilleries.$w$),
  ($w$nikka pure malt red$w$, $w$Japanese blended malt whisky by Nikka/Asahi Group (43%). Notes of toasted grain, light smoke and dried fruit. A blend of malts distilled in traditional pot stills.$w$),
  ($w$bellevoye bleu$w$, $w$French blended malt whisky by Les Bienheureux (40%). Notes of ripe fruit, honey and mild spice. A blend of three French malts, finished in Bordeaux wine casks.$w$),
  ($w$p&m tourbe$w$, $w$Corsican single malt by Domaine Mavela (42%). Smoky notes, chestnut honey and Mediterranean spice. Peated and original, distilled in Corsica.$w$),
  ($w$uberach single malt$w$, $w$Alsatian single malt by the Distillerie Bertrand/Uberach (42.2%). Notes of grain, white fruit and light honey. Rounded and approachable, one of the first whiskies certified IGP Whisky d'Alsace.$w$),
  ($w$eddu silver$w$, $w$Breton whisky by the Distillerie des Menhirs (40%). Notes of grain, hazelnut and dried fruit. Unique in the world, distilled from buckwheat rather than barley.$w$),
  ($w$wambrechies 8 ans$w$, $w$Northern French single malt by the Distillerie Claeyssens de Wambrechies (40%). Notes of grain, honey and white fruit. Light and rounded, distilled near Lille since 1817.$w$),
  ($w$michel couvreur overaged$w$, $w$Single malt matured in Burgundy by the Michel Couvreur house (43%). Notes of dried fruit, sherry and oak. Young Scotch malt imported and then aged in sherry casks in Burgundy cellars.$w$),
  ($w$kornog taouarc'h$w$, $w$Peated Breton single malt by Glann ar Mor (46%). Smoky notes, sea spray and ripe fruit. Distilled using traditional artisanal methods, non-chill-filtered.$w$),
  ($w$the belgian owl$w$, $w$Belgian single malt by The Belgian Owl Distillery (46%). Notes of fresh grain, honey and white fruit. Distilled near Liège from Belgian barley, non-chill-filtered.$w$),
  ($w$radermacher lambertus single malt$w$, $w$Belgian single malt by the Distillerie Radermacher (46%). Notes of grain, white fruit and light honey. Made by Belgium's oldest distillery, in the East Cantons.$w$),
  ($w$goldlys family reserve$w$, $w$Belgian single grain whisky by Filliers Distillery (40%). Notes of dried fruit, sherry and honey. Rounded and fruity, made in East Flanders by a historic family distillery.$w$),
  ($w$paul john edited$w$, $w$Indian single malt by Paul John Distilleries (46%). Notes of tropical fruit, vanilla and a light smoky touch. Lightly peated, distilled in Goa.$w$),
  ($w$indri trini$w$, $w$Indian single malt by Piccadily Distilleries (46%). Notes of candied fruit, caramel and mild spice. Triple matured in bourbon, sherry and French wine casks, internationally awarded.$w$),
  ($w$starward solera$w$, $w$Australian single malt by Starward Distillery (43%). Notes of red berries, caramel and vanilla. Australian wine cask finished using the solera method, fruity and indulgent.$w$),
  ($w$bakery hill peated cask strength$w$, $w$Australian single malt by Bakery Hill Distillery (60%). Intense smoky notes, ripe fruit and spice. Cask strength, unreduced, bolder than the Classic Malt.$w$),
  ($w$kavalan solist vinho barrique$w$, $w$Taiwanese single malt by Kavalan Distillery/King Car Group (approx. 57.8%, varies by batch). Notes of red berries, vanilla and spice. Single cask strength, finished in Portuguese wine casks.$w$),
  ($w$puni sole$w$, $w$Italian single malt by Puni Distillery (46%). Notes of dried fruit, honey and mild spice. Matured in Marsala and sherry casks, distilled in South Tyrol.$w$),
  ($w$millstone 100 rye$w$, $w$Dutch rye whisky by Zuidam Distillers (50%). Notes of spicy rye, caramel and fresh oak. 100% rye, small pot distilled and matured 100 months in new American oak casks.$w$),
  ($w$johnnie walker 18$w$, $w$Blended Scotch by Diageo (40%). Notes of candied fruit, honey and woody spice. Rich and refined, more mature than the Gold Label Reserve.$w$),
  ($w$chivas regal mizunara$w$, $w$Blended Scotch by Chivas Brothers/Pernod Ricard (40%). Japanese mizunara oak cask finished, with notes of dried fruit, spice and sandalwood. Original and refined.$w$),
  ($w$ballantine's 21$w$, $w$Blended Scotch by Chivas Brothers/Pernod Ricard (40%). Notes of candied fruit, honey and oak. Rich and complex, one of the oldest premium blends in the range.$w$),
  ($w$dewar's 15 the monarch$w$, $w$Blended Scotch by John Dewar & Sons/Bacardi (40%). Notes of ripe fruit, honey and spiced oak. Richer than the Dewar's 12 Year Old, triple matured.$w$),
  ($w$jura 18$w$, $w$Island single malt by Jura Distillery/Whyte and Mackay (44%). Notes of dried fruit, sherry and oak. Richer and more mature than the 10 Year Old Isle of Jura.$w$),
  ($w$talisker 18$w$, $w$Island single malt by Talisker Distillery/Diageo (45.8%). Smoky notes, ripe fruit and pepper. Richer and more complex than the 10 Year Old Talisker.$w$),
  ($w$oban little bay$w$, $w$Highland single malt by Oban Distillery/Diageo (43%). Notes of honey, ripe fruit and a light saline touch. No age statement, matured in small casks for greater intensity.$w$),
  ($w$compass box the peat monster$w$, $w$Blended malt Scotch by Compass Box Whisky Company (46%). Intense smoky notes, pepper and citrus. A blend of peated Islay and Highland malts, bold and assertive.$w$),
  ($w$monkey shoulder smokey monkey$w$, $w$Blended malt Scotch by William Grant & Sons (40%). Smoky notes, vanilla and mellow grain. A peated version of the classic Monkey Shoulder, bolder in style.$w$),
  ($w$naked malt$w$, $w$Blended malt Scotch by William Grant & Sons (40%). Notes of dried fruit, sherry and honey. No grain whisky, fully matured in first-fill Spanish sherry casks, formerly named "The Naked Grouse".$w$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'whisky')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
