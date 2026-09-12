-- ============================================================
-- INSERT traductions EN pour le lot 1 de whiskies (à exécuter APRÈS insert_whisky_batch2.sql)
-- ============================================================

INSERT INTO drink_translations (drink_id, lang, description)
SELECT sn.id, 'en', t.description FROM (VALUES
  ($w$mortlach 16$w$, $w$Speyside single malt by Mortlach Distillery (43.4%). Notes of smoked meat, dried fruit and sherry. Rich and meaty, nicknamed "the Beast of Dufftown" for its robust style.$w$),
  ($w$the glenrothes 12$w$, $w$Speyside single malt by The Glenrothes Distillery (40%). Notes of citrus, honey and mild spice. Rounded and fruity, aged in Spanish sherry casks.$w$),
  ($w$craigellachie 13$w$, $w$Speyside single malt by Craigellachie Distillery (46%). Sulphury, meaty notes, ripe fruit and a light smokiness. A traditional, robust style, non-chill-filtered.$w$),
  ($w$dalwhinnie 15$w$, $w$Highland single malt by Dalwhinnie Distillery (43%). Notes of honey, heather and a hint of smoke. Distilled at Scotland's highest altitude, gentle and delicate.$w$),
  ($w$glendronach 12$w$, $w$Highland single malt by GlenDronach Distillery (43%). Notes of dried fruit, sherry and dark chocolate. Rich and dark, fully matured in Spanish sherry casks.$w$),
  ($w$benromach 10$w$, $w$Speyside single malt by Benromach Distillery (43%). Notes of ripe fruit, malt and a subtle touch of smoke. A traditional Speyside style, non-chill-filtered.$w$),
  ($w$aberfeldy 12$w$, $w$Highland single malt by Aberfeldy Distillery (40%). Notes of honey, white fruit and mellow malt. Rounded and approachable, the historic heart of the Dewar's blend.$w$),
  ($w$royal lochnagar 12$w$, $w$Highland single malt by Royal Lochnagar Distillery (40%). Notes of dried fruit, malt and mellow oak. Rare and refined, a distillery favoured by the British royal family.$w$),
  ($w$knockando 12$w$, $w$Speyside single malt by Knockando Distillery (43%). Notes of grain, honey and white fruit. Light and elegant, a discreet, lesser-known Speyside.$w$),
  ($w$balblair 15$w$, $w$Highland single malt by Balblair Distillery (46%). Notes of tropical fruit, vanilla and ginger. Lively and fruity, aged in bourbon casks.$w$),
  ($w$glen moray 12$w$, $w$Speyside single malt by Glen Moray Distillery (40%). Notes of vanilla, honey and white fruit. Light and affordable, a classic, approachable Speyside.$w$),
  ($w$glen ord 12$w$, $w$Highland single malt by Glen Ord Distillery (40%). Notes of dried fruit, mild spice and oak. Rounded and generous, marketed as The Singleton in Europe.$w$),
  ($w$tobermory 12$w$, $w$Island single malt by Tobermory Distillery (46.3%). Notes of fresh fruit, honey and a hint of salinity. Unpeated, distilled on the Isle of Mull.$w$),
  ($w$ledaig 10$w$, $w$Island single malt by Tobermory Distillery (46.3%). Smoky notes, sea spray and ripe fruit. The peated expression from the Mull distillery, robust and maritime.$w$),
  ($w$kilchoman machir bay$w$, $w$Islay single malt by Kilchoman Distillery (46%). Notes of smoke, vanilla and citrus. Young and lively, one of the few remaining farm distilleries on the island.$w$),
  ($w$the arran malt 10$w$, $w$Island single malt by Isle of Arran Distillery (46%). Notes of fresh fruit, vanilla and a light spice. Unpeated, light and fruity.$w$),
  ($w$isle of jura 10$w$, $w$Island single malt by Jura Distillery (40%). Notes of honey, nuts and a light smoky touch. Rounded and easy-drinking, distilled on the near-deserted Isle of Jura.$w$),
  ($w$bladnoch 10$w$, $w$Lowland single malt by Bladnoch Distillery (46.7%). Floral notes, citrus and fresh grain. Light and delicate, Scotland's southernmost distillery.$w$),
  ($w$loch lomond 12$w$, $w$Highland single malt by Loch Lomond Distillery (46%). Notes of ripe fruit, honey and vanilla. Rounded and fruity, distilled by the famous loch.$w$),
  ($w$tullibardine 12$w$, $w$Highland single malt by Tullibardine Distillery (40%). Notes of vanilla, white fruit and grain. Light and rounded, aged in bourbon casks.$w$),
  ($w$fettercairn 12$w$, $w$Highland single malt by Fettercairn Distillery (46%). Notes of tropical fruit, honey and spice. Rounded and fruity, using a unique cooling technique on the still neck.$w$),
  ($w$strathisla 12$w$, $w$Speyside single malt by Strathisla Distillery (40%). Notes of dried fruit, malt and mellow oak. Rounded and traditional, the heart of the Chivas Regal blend.$w$),
  ($w$longmorn 18$w$, $w$Speyside single malt by Longmorn Distillery (57.6%). Notes of ripe fruit, rich malt and spice. Cask strength, non-chill-filtered, launched in 2024 for the distillery's 130th anniversary.$w$),
  ($w$benriach 10$w$, $w$Speyside single malt by BenRiach Distillery (43%). Notes of fresh fruit, honey and grain. Light and fruity, unpeated.$w$),
  ($w$glenallachie 12$w$, $w$Speyside single malt by The GlenAllachie Distillery (46%). Notes of dried fruit, sherry and spice. Rich and generous, fully matured in sherry casks.$w$),
  ($w$glen scotia 15$w$, $w$Campbeltown single malt by Glen Scotia Distillery (46%). Saline notes, ripe fruit and a light smokiness. Maritime and full-bodied, one of the last distilleries in Campbeltown.$w$),
  ($w$clynelish 14$w$, $w$Highland single malt by Clynelish Distillery (46%). Waxy notes, tropical fruit and a light saline touch. Complex and distinctive, prized for its unique character.$w$),
  ($w$royal brackla 12$w$, $w$Highland single malt by Royal Brackla Distillery (46%). Notes of ripe fruit, honey and oak. Rounded and fruity, the first distillery granted a royal warrant, in 1835.$w$),
  ($w$glengoyne 12$w$, $w$Highland single malt by Glengoyne Distillery (43%). Notes of ripe fruit, malt and mellow oak. Rounded and smoke-free, air-dried rather than peat-dried.$w$),
  ($w$scapa skiren$w$, $w$Island single malt by Scapa Distillery (40%). Notes of white fruit, vanilla and a hint of salinity. Smooth and rounded, distilled in Orkney.$w$),
  ($w$lagavulin distillers edition$w$, $w$Islay single malt by Lagavulin Distillery (43%). Pedro Ximénez cask finished, with notes of smoke, dried fruit and sweet sherry. Rounder and sweeter than the classic Lagavulin.$w$),
  ($w$talisker storm$w$, $w$Island single malt by Talisker Distillery (45.8%). Smoky notes, sea spray and pepper. Younger and rawer than the classic Talisker, with intense maritime accents.$w$),
  ($w$bowmore 18$w$, $w$Islay single malt by Bowmore Distillery (43%). Notes of smoke mingled with dark chocolate and dried fruit. Rich and balanced, more complex than the Bowmore 12 Year Old.$w$),
  ($w$auchentoshan three wood$w$, $w$Lowland single malt by Auchentoshan Distillery (43%). Triple matured in bourbon, oloroso and Pedro Ximénez casks. Rich and fruity, more intense than the classic Auchentoshan.$w$),
  ($w$glenmorangie 18 year old$w$, $w$Highland single malt by Glenmorangie Distillery (43%). Notes of candied fruit, oak and mild spice. Rich and complex, matured in two stages across bourbon then sherry casks.$w$),
  ($w$glenmorangie signet$w$, $w$Highland single malt by Glenmorangie Distillery (46%). Notes of dark chocolate, roasted coffee and chocolate malt barley. Rich and bold, one of the distillery's most experimental releases.$w$),
  ($w$dalmore 15$w$, $w$Highland single malt by The Dalmore Distillery (40%). Notes of candied fruit, chocolate and mild spice. Rich and opulent, matured across three types of sherry casks.$w$),
  ($w$macallan 18 sherry oak$w$, $w$Speyside single malt by The Macallan Distillery (43%). Notes of dried fruit, sherry and woody spice. Dense and generous, fully matured in Spanish sherry casks for eighteen years.$w$),
  ($w$glenlivet 18$w$, $w$Speyside single malt by The Glenlivet Distillery (40%). Notes of dried fruit, spice and oak. Rich and complex, more mature than the Glenlivet 12 Year Old.$w$),
  ($w$balvenie 21 portwood$w$, $w$Speyside single malt by The Balvenie Distillery (40%). Port cask finished, with notes of red berries, honey and spice. Rich and velvety, one of the distillery's great age statements.$w$)
) AS t(search_name, description)
JOIN drinks sn ON sn.search_name = t.search_name AND sn.world_id = (SELECT id FROM worlds WHERE slug = 'whisky')
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
