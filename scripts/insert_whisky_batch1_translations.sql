-- ============================================================
-- INSERT traductions EN pour le lot 1 de whiskies (à exécuter APRÈS insert_whisky_batch1.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($w$johnnie walker gold label reserve$w$, $w$Blended Scotch by Diageo (40%). Notes of honey, tropical fruit and creamy vanilla. Rich and silky, a more premium blend than the Black Label, showcasing Speyside malts.$w$),
  ($w$johnnie walker blue label$w$, $w$Blended Scotch by Diageo (40%). Notes of delicate smoke, honey and dried fruit. The top of the Johnnie Walker range, a rare blend of exceptional whiskies.$w$),
  ($w$johnnie walker green label$w$, $w$Blended malt Scotch by Diageo (43%). Grassy notes, green apple and a light smokiness. A blend of single malts only, no grain, for a bolder profile.$w$),
  ($w$chivas regal 18$w$, $w$Blended Scotch by Chivas Brothers (40%). Notes of dried fruit, honey and spiced oak. Rich and velvety, a more mature, complex take than the Chivas 12 Year Old.$w$),
  ($w$chivas regal extra 13$w$, $w$Blended Scotch by Chivas Brothers (40%). Stout beer cask finished, with notes of caramel, chocolate and dried fruit. Original and rich, a modern take on the range.$w$),
  ($w$ballantine's 12$w$, $w$Blended Scotch by Chivas Brothers (40%). Notes of vanilla, pear and light honey. Rounded and fruity, a more elaborate take than the Ballantine's Finest.$w$),
  ($w$ballantine's 17$w$, $w$Blended Scotch by Chivas Brothers (40%). Notes of ripe fruit, mild spice and oak. Elegant and refined, one of the most recognised premium blends.$w$),
  ($w$ballantine's hard fired$w$, $w$Blended Scotch by Chivas Brothers (40%). Intensely charred casks, with notes of toasted caramel and light smoke. Bold and original, a signature quite distinct from the classic blend.$w$),
  ($w$dewar's 12$w$, $w$Blended Scotch by John Dewar & Sons (40%). Notes of honey, dried fruit and mellow oak. Double matured for a smoother, rounder blend.$w$),
  ($w$dewar's 18$w$, $w$Blended Scotch by John Dewar & Sons (40%). Notes of candied fruit, dark chocolate and spice. Rich and complex, a premium version highly valued by connoisseurs.$w$),
  ($w$the famous grouse smoky black$w$, $w$Blended Scotch by William Grant & Sons (40%). Smoky notes, dark fruit and peated malt. Bolder than the classic Famous Grouse, with a touch of Islay. Formerly named "Black Grouse".$w$),
  ($w$grant's sherry cask finish$w$, $w$Blended Scotch by William Grant & Sons (40%). Sherry cask finished, with notes of dried fruit, raisin and mild spice. Rounded and indulgent, richer than the Triple Wood.$w$),
  ($w$william lawson's scottish gold$w$, $w$Blended Scotch by Bacardi (40%). Bourbon cask finished, with notes of vanilla and white fruit. Smooth and rounded, more elaborate than the classic William Lawson's.$w$),
  ($w$clan campbell$w$, $w$Blended Scotch by Stock Spirits Group (40%). Light notes of grain, honey and white fruit. Light and approachable, one of the best-selling blends in France.$w$),
  ($w$label 5$w$, $w$Blended Scotch by La Martiniquaise (40%). Notes of mellow grain and light vanilla. Light and easy-drinking, a very popular blend on the French market.$w$),
  ($w$passport scotch$w$, $w$Blended Scotch by Pernod Ricard (40%). Subtle notes of grain and light fruit. Simple and affordable, an entry-level blend for everyday drinking.$w$),
  ($w$sir edward's$w$, $w$Blended Scotch by La Martiniquaise-Bardinet (40%). Notes of grain and light white fruit. Blended in Scotland, bottled in Bordeaux, a discreet, affordable blend.$w$),
  ($w$vat 69$w$, $w$Blended Scotch by Diageo (40%). Notes of grain, light honey and dried fruit. A historic blend created in 1882, simple and rounded.$w$),
  ($w$bell's original$w$, $w$Blended Scotch by Diageo (40%). Notes of grain, light fruit and a hint of smoke. Light and rounded, one of the best-selling historic blends in the UK.$w$),
  ($w$teacher's highland cream$w$, $w$Blended Scotch by Suntory Global Spirits (40%). Smoky, malty notes and dried fruit. Bolder than the average blend, with a high proportion of peated malts.$w$),
  ($w$white horse$w$, $w$Blended Scotch by Diageo (40%). Smoky notes from Islay malts, grain and honey. Historic and bold, featuring Lagavulin in its blend.$w$),
  ($w$100 pipers$w$, $w$Blended Scotch by Pernod Ricard (43%). Light notes of grain and white fruit. Simple and light, an approachable blend especially popular in export markets.$w$),
  ($w$grand old parr 12 ans$w$, $w$Blended Scotch by Diageo (40%). Notes of dried fruit, honey and oak. Rich and rounded, a historic blend born in 1909, aged a minimum of twelve years.$w$),
  ($w$something special$w$, $w$Blended Scotch by Chivas Brothers (40%). Notes of honey, white fruit and mellow grain. Light and rounded, especially popular in Latin America and Europe.$w$),
  ($w$buchanan's deluxe$w$, $w$Blended Scotch by Diageo (40%). Notes of ripe fruit, honey and mellow oak. Rounded and generous, a historic blend hugely popular in Latin America.$w$),
  ($w$black & white$w$, $w$Blended Scotch by Diageo (40%). Notes of grain, dried fruit and subtle smoke. A historic blend launched in 1884, light and approachable.$w$),
  ($w$haig gold label$w$, $w$Blended Scotch by Diageo (40%). Notes of mellow grain and light fruit. Simple and rounded, a historic blend from the Haig family.$w$),
  ($w$the antiquary$w$, $w$Blended Scotch by J & W Hardie (40%). Notes of dried fruit, honey and mellow malt. Rounded and traditional, a low-key Scotch blend.$w$),
  ($w$j&b jet$w$, $w$Blended Scotch by Diageo (40%). Notes of peated malts, toasted grain and smoke. Bolder and darker than the classic J&B Rare.$w$),
  ($w$j&b reserve 15$w$, $w$Blended Scotch by Diageo (40%). Notes of honey, ripe fruit and oak. Richer and more mature than the J&B Rare, aged a minimum of fifteen years.$w$),
  ($w$jameson caskmates stout edition$w$, $w$Irish whiskey by Midleton Distillery (40%). Casks that previously held Irish stout, with notes of chocolate, coffee and roasted malt. Original and indulgent, a collaboration with local breweries.$w$),
  ($w$jameson 18$w$, $w$Blended Irish whiskey by Midleton Distillery (46%). Notes of dried fruit, oak and mild spice. Rich and complex, non-chill-filtered, the top of the Jameson range.$w$),
  ($w$bushmills 10$w$, $w$Irish single malt by Old Bushmills Distillery (40%). Notes of honey, white fruit and vanilla. Rounded and fruity, aged in bourbon casks.$w$),
  ($w$bushmills 16$w$, $w$Irish single malt by Old Bushmills Distillery (40%). Triple matured in bourbon, sherry and port casks. Rich and complex, one of the distillery's great age statements.$w$),
  ($w$tullamore d.e.w. 12$w$, $w$Blended Irish whiskey by Tullamore Distillery (40%). Notes of honey, ripe fruit and oak. Richer than the classic Tullamore D.E.W., aged a minimum of twelve years.$w$),
  ($w$tullamore d.e.w. 14$w$, $w$Irish single malt whiskey by Tullamore Distillery (41.3%). Notes of dried fruit, honey and woody spice. Rich and structured, aged a minimum of fourteen years.$w$),
  ($w$powers john's lane$w$, $w$Irish single pot still whiskey by Midleton Distillery (46%). Notes of dried fruit, spice and toasted oak. Rich and intense, a tribute to the historic John's Lane distillery.$w$),
  ($w$redbreast 12 cask strength$w$, $w$Irish single pot still whiskey by Midleton Distillery (57.5%). Intense notes of fruit, spice and honey. Powerful and undiluted, for thrill-seeking enthusiasts.$w$),
  ($w$yellow spot$w$, $w$Irish single pot still whiskey by Midleton Distillery (46%). Notes of tropical fruit, honey and spiced oak. Rich and fruity, finished in Malaga wine casks.$w$),
  ($w$the sexton$w$, $w$Irish single malt by Proximo Spirits (40%). Notes of dried fruit, sherry and chocolate. Rounded and dark, fully matured in sherry casks.$w$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'whisky')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
