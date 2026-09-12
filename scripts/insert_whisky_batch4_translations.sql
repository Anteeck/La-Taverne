-- ============================================================
-- INSERT traductions EN pour le lot 1 de whiskies (à exécuter APRÈS insert_whisky_batch4.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($w$glenfiddich 18$w$, $w$Speyside single malt by Glenfiddich Distillery/William Grant & Sons (40%). Notes of candied fruit, oak and mild spice. Richer and more mature than the Glenfiddich 12 Year Old.$w$),
  ($w$glenfiddich 21 gran reserva$w$, $w$Speyside single malt by Glenfiddich Distillery/William Grant & Sons (40%). Caribbean rum cask finished, with notes of tropical fruit, molasses and spice. Rich and exotic.$w$),
  ($w$glenfiddich fire & cane$w$, $w$Speyside single malt by Glenfiddich Distillery/William Grant & Sons (43%). Smoky notes mingled with molasses and caramel. A blend of peated malts and rum casks, original and bold.$w$),
  ($w$the balvenie 12 single barrel first fill$w$, $w$Speyside single malt by The Balvenie Distillery/William Grant & Sons (47.8%). Notes of honey, vanilla and white fruit. From a single first-fill cask, rich and intense.$w$),
  ($w$the balvenie 16 triple cask$w$, $w$Speyside single malt by The Balvenie Distillery/William Grant & Sons (40%). Notes of honey, white fruit and mild spice. Matured across three cask types, rounder than the 12 Year Old DoubleWood.$w$),
  ($w$aberlour 16 double cask$w$, $w$Speyside single malt by Aberlour Distillery/Chivas Brothers (40%). Notes of dried fruit, sherry and spiced oak. Rich and rounded, more mature than the 12 Year Old Double Cask.$w$),
  ($w$aberlour a'bunadh$w$, $w$Speyside single malt by Aberlour Distillery/Chivas Brothers (approx. 60%, varies by batch). Intense notes of dried fruit, sherry and spice. Cask strength, unreduced, fully matured in Spanish sherry casks.$w$),
  ($w$macallan rare cask$w$, $w$Speyside single malt by The Macallan Distillery/Edrington (43%). Notes of dried fruit, sherry and woody spice. No age statement, a blend of rare, older sherry casks.$w$),
  ($w$macallan 15 triple cask$w$, $w$Speyside single malt by The Macallan Distillery/Edrington (43%). Notes of vanilla, white fruit and mild spice. Matured across American and European sherry and bourbon casks.$w$),
  ($w$cardhu amber rock$w$, $w$Speyside single malt by Cardhu Distillery/Diageo (40%). Notes of honey, white fruit and vanilla. No age statement, light and approachable.$w$),
  ($w$cragganmore distillers edition$w$, $w$Speyside single malt by Cragganmore Distillery/Diageo (40%). Ruby port cask finished, with notes of red berries, spice and rich malt. More intense than the 12 Year Old Cragganmore.$w$),
  ($w$laphroaig quarter cask$w$, $w$Islay single malt by Laphroaig Distillery/Suntory Global Spirits (48%). Intense smoky notes, vanilla and spice. Matured in small quarter casks for greater wood contact.$w$),
  ($w$laphroaig 18$w$, $w$Islay single malt by Laphroaig Distillery/Suntory Global Spirits (48%). Softer smoky notes, dried fruit and oak. Rounder and more mature than the 10 Year Old Laphroaig.$w$),
  ($w$ardbeg corryvreckan$w$, $w$Islay single malt by Ardbeg Distillery/Moët Hennessy (57.1%). Powerful smoky notes, black pepper and citrus. Cask strength, intense and wild, named after a nearby whirlpool.$w$),
  ($w$ardbeg an oa$w$, $w$Islay single malt by Ardbeg Distillery/Moët Hennessy (46.6%). Gentle smoky notes, chocolate and dark fruit. Rounder and more approachable than the Ardbeg 10, blended in a dedicated vat.$w$),
  ($w$bruichladdich port charlotte 10$w$, $w$Islay single malt by Bruichladdich Distillery/Rémy Cointreau (50%). Smoky notes, sea spray and ripe fruit. Peated, bolder than the unpeated Classic Laddie.$w$),
  ($w$bunnahabhain 18$w$, $w$Islay single malt by Bunnahabhain Distillery/CVH Spirits (46.3%). Notes of dried fruit, sherry and a light saline touch. Richer and more complex than the 12 Year Old Bunnahabhain.$w$),
  ($w$auchentoshan american oak$w$, $w$Lowland single malt by Auchentoshan Distillery/Suntory Global Spirits (40%). Notes of vanilla, honey and white fruit. No age statement, fully matured in American bourbon casks.$w$),
  ($w$speyburn 10$w$, $w$Speyside single malt by Speyburn Distillery/Inver House Distillers (40%). Notes of grain, honey and white fruit. Light and affordable, a discreet Speyside.$w$),
  ($w$tomintoul 12$w$, $w$Speyside single malt by Tomintoul Distillery/Angus Dundee Distillers (40%). Notes of fresh fruit, honey and mellow grain. Light and fruity, nicknamed "the gentle Speyside".$w$),
  ($w$the glenturret triple wood$w$, $w$Highland single malt by The Glenturret Distillery/Lalique Group (45%). Notes of ripe fruit, honey and oak. Matured across three cask types, made at Scotland's oldest distillery.$w$),
  ($w$glen garioch 12$w$, $w$Highland single malt by Glen Garioch Distillery/Suntory Global Spirits (48%). Spicy notes, ripe fruit and rich malt. Non-chill-filtered, bolder than the average Highland.$w$),
  ($w$deanston 18$w$, $w$Highland single malt by Deanston Distillery/CVH Spirits (46.3%). Notes of ripe fruit, honey and oak. Richer and more mature than the classic Deanston, non-chill-filtered.$w$),
  ($w$the glenallachie 15$w$, $w$Speyside single malt by The GlenAllachie Distillery (46%). Notes of dried fruit, sherry and woody spice. Richer and more complex than the 12 Year Old GlenAllachie.$w$),
  ($w$the deveron 12$w$, $w$Highland single malt by Macduff Distillery/John Dewar & Sons (40%). Notes of fresh fruit, honey and mellow grain. Light and fruity, little known to the general public.$w$),
  ($w$tamnavulin double cask$w$, $w$Speyside single malt by Tamnavulin Distillery/Whyte and Mackay (40%). Notes of red berries, vanilla and honey. Sherry cask finished, smooth and fruity, no age statement.$w$),
  ($w$inchmurrin 12$w$, $w$Highland single malt by Loch Lomond Distillery/Loch Lomond Group (46%). Notes of fresh fruit, vanilla and grain. Light and fruity, named after an island in Loch Lomond.$w$),
  ($w$old pulteney 18$w$, $w$Highland single malt by Old Pulteney Distillery/Inver House Distillers (46%). Saline notes, ripe fruit and oak. Richer and more maritime than the 12 Year Old Old Pulteney.$w$),
  ($w$craigellachie 17$w$, $w$Speyside single malt by Craigellachie Distillery/Bacardi (46%). Sulphury notes, dried fruit and spiced oak. More complex and mature than the 13 Year Old Craigellachie.$w$),
  ($w$benriach the twelve$w$, $w$Speyside single malt by BenRiach Distillery/Brown-Forman (46%). Notes of ripe fruit, honey and oak. Matured across bourbon, sherry and port casks.$w$),
  ($w$glendronach 15 revival$w$, $w$Highland single malt by GlenDronach Distillery/Brown-Forman (46%). Notes of dried fruit, sherry and dark chocolate. Richer and darker than the 12 Year Old GlenDronach.$w$),
  ($w$bowmore no. 1$w$, $w$Islay single malt by Bowmore Distillery/Suntory Global Spirits (40%). Notes of gentle smoke, honey and white fruit. No age statement, matured in Scotland's oldest warehouse, partly below sea level.$w$),
  ($w$jameson crested$w$, $w$Blended Irish whiskey by Midleton Distillery/Irish Distillers (40%). Notes of ripe fruit, honey and oak. Richer than the classic Jameson, with a high pot still content.$w$),
  ($w$green spot chateau leoville barton$w$, $w$Irish single pot still whiskey by Midleton Distillery/Irish Distillers (46%). Château Léoville Barton Bordeaux cask finished, with notes of red berries, spice and oak. Rich and original.$w$),
  ($w$midleton very rare$w$, $w$Blended Irish whiskey by Midleton Distillery/Irish Distillers (40%). Notes of candied fruit, honey and oak. An annual prestige edition, one of the most sought-after Irish whiskeys.$w$),
  ($w$knappogue castle 12$w$, $w$Irish single malt distilled at Old Bushmills Distillery for Cobblestone Brands (40%). Notes of white fruit, honey and vanilla. Light and rounded, named after a castle in County Clare.$w$),
  ($w$writers' tears copper pot$w$, $w$Blended Irish whiskey by Walsh Whiskey (40%). Notes of ripe fruit, honey and grain. A blend of pot still and single malt, no grain whiskey, rounded and fruity.$w$),
  ($w$method and madness single grain$w$, $w$Irish single grain whiskey by Midleton Distillery/Irish Distillers (46%). Notes of vanilla, tropical fruit and mellow grain. French oak cask finished, Midleton's experimental range.$w$),
  ($w$kilbeggan small batch rye$w$, $w$Irish rye whiskey by Kilbeggan Distillery/Suntory Global Spirits (43%). Spicy notes of pepper, grain and light fruit. A rare example of rye produced in Ireland.$w$),
  ($w$west cork 8 single malt$w$, $w$Irish single malt by West Cork Distillers (40%). Notes of vanilla, honey and white fruit. Matured in first-fill flame-charred bourbon casks, produced on Ireland's south-west coast.$w$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'whisky')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
