-- ============================================================
-- SEED translations EN
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Artisanal blonde re-fermented in the bottle, with notes of citrus, coriander and yeast.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Golden abbey beer with fruity and spiced aromas, and a light malty sweetness.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Unfiltered white beer with notes of orange and coriander, very refreshing.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Fresh and slightly bitter lager, an icon of international beer.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Certified abbey blonde with aromas of honey, fruit and floral hops.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Great Trappist beer with a mahogany robe and complex aromas of dried fruits and spices.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Belgian strong blonde, high fermentation, generous foam and a distinctive dry bitterness.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Triple brewed with three grains (barley, wheat, oats), with aromas of vanilla and fruit.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Unique Trappist ale, re-fermented with wild yeasts, delivering a dry and fruity bitterness.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Iconic stout with a creamy head, aromas of coffee and dark chocolate.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', '100% produced and aged in Cuba from local sugarcane molasses. Nose: soft bouquet with touches of oak, molasses and sugarcane. Well-balanced and complex palate: sweet, smooth and fruity with a slight citrus note. Ideal for Mojito and Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Aged in ex-bourbon barrels, this rum reveals the flavors of the Cuban terroir: aromatic tobacco, sweet tropical fruits, molasses, spices and vanilla from continuous aging. Exceptional and delicate nose with notes of cocoa, vanilla, cedar and mild tobacco. Intense, round and velvety palate.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Elegant blend of rum reserves aged up to 12 years, primarily in pot still and batch alembic. Nose: orange peel, toffee and liquorice. Palate: fudge, oak and vanilla for a long and persistent finish. World #1 in volume in the super premium category.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Blend of pot still and column rums aged a minimum of 12 years in the Jamaican tropical climate, limestone-filtered water, no added flavors. Nose: toasted oak, dried fruits and hazelnut. Palate: intense cocoa, molasses, orange peel, rich vanilla and coffee. Long, bittersweet finish.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'AOC Martinique agricultural rum distilled from fresh sugarcane juice, aged 4 years in ex-bourbon and French oak barrels. Nose: mocha, cocoa, candied orange and vanilla pod. Very smooth and balanced palate, with overwhelming notes of woody vanilla and toasted coconut.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'AOC Martinique white agricultural rum, distilled in a Savalle column still from cane juice grown on the slopes of Mount Pelée. Nose: fresh lime, honey, sugarcane flower and white pepper. Smooth and generous palate. Lively, floral and fruity — ideal in Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'A tribute to 3 great Caribbean terroirs: Barbados (richness), Trinidad (finesse) and Jamaica (structure). Nose: delicate brown sugar, honey, coffee bean, baking spices, vanilla and clove. Biscuity, bittersweet and light palate. Quick, refined finish. Perfect for Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Light and aromatic rum aged 1 to 3 years in American oak barrels, charcoal-filtered for characteristic purity and smoothness. Nose: floral and fruity, with notes of orange blossom and citrus. Palate: light, tropical fruits, slight sweetness and subtle vanilla. Clean and fresh finish.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'From the world''s oldest rum distillery (1703). Blend of rums aged 5 to 17 years in bourbon, American whiskey and cognac barrels. Nose: salted caramel, roasted fig, clove and dark chocolate. Round and complex palate. Gold Medal at the San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Distilled from the first pressing of fresh sugarcane juice and aged at 2,300m altitude using the Sistema Solera in ex-bourbon, sherry and Pedro Ximénez barrels. Nose: sweet caramel, vanilla, cocoa, butterscotch, caramelised cashews. Complex, generous and full-bodied palate: dried fruits, apricot, oak, nutmeg and tobacco.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Aged in bourbon and sherry casks. Fruity nose: fresh pear, green apple, honey and vanilla. Smooth and slightly creamy palate with stone fruit, butter and cinnamon notes. Short, sweet finish.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Iconic peated single malt from Islay. Medicinal nose with peat, sea kelp and Manuka honey. Sweet and aromatic palate with notes of toffee, maple syrup and dark chocolate. Long, smoky finish.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Aged in European oak casks previously used for Jerez sherry. Nose: dried fruits, candied orange peel, oak, ginger and nutmeg. Palate: Corinthian raisins, ginger syrup, cinnamon and vanilla.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Blend of whiskies aged a minimum of 12 years. Nose: dark tropical fruits and vanilla. Palate: deep notes developed in oak barrels with creamy toffee. Finish: soft, warming smoke — the signature of the Johnnie Walker house.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Filtered drop by drop through 3 metres of maple charcoal and aged in new white oak barrels. Balanced and round profile with notes of caramel, vanilla and wood, highlighted by a light fruity aroma. Remarkable consistency from bottle to bottle.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Wheat bourbon (red winter wheat instead of rye). Nose: soft caramel, vanilla, brown sugar and floral notes. Light and silky palate with caramel, vanilla and cherries. Dry finish with black pepper and a light touch of oak.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Triple-distilled Irish whiskey, a blend of pot still and grain. Nose: slight floral touch, spiced wood and sweet notes. Palate: perfect balance of spices, nuts, vanilla and a light sherry note. Exceptionally smooth texture.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Blend of malts and grains from the Yamazaki, Hakushu and Chita distilleries, aged in 5 types of cask including rare Mizunara oak. Nose: floral, rose, honey, yuzu and sandalwood. Silky palate: white peach, apricot, milk chocolate and soft spices.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Japan''s first single malt, aged in American, Spanish (Oloroso sherry) and Japanese Mizunara oak casks. Nose: peach, pineapple, grapefruit and jasmine. Fruity and spiced palate: apricot, coconut, clove and Mizunara oak incense.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Iconic coastal single malt, one of Diageo''s Classic Malts. Nose: warm and sweet, fruity (ripe stone fruits, fruit cake) with cereal and orange notes, then a slight saltiness and smoke. Dense and enveloping palate: fruit bread, orange zest, clove and green apple. Long finish with dark chocolate tannins.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'en', 'Japanese blended whisky produced by San Foods Co. in Yamanashi prefecture. Light and floral nose with fruity notes. Balanced palate between woody, floral notes and a slightly honeyed fruity touch. Soft and discreet finish. Ideal as a Highball with sparkling water and a lemon zest.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
