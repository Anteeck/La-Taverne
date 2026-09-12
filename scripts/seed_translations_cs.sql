-- ============================================================
-- SEED translations CS
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Řemeslné světlé pivo refermentované v lahvi, s tóny citrusů, koriandru a kvasnic.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Zlatavé klášterní pivo s ovocnými a kořeněnými aromaty a lehkou sladovitou sladkostí.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Nefiltrované pšeničné pivo s tóny pomeranče a koriandru, velmi osvěžující.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Svěží a lehce hořké ležáku, ikona mezinárodního piva.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Certifikované světlé klášterní pivo s aromaty medu, ovoce a květinového chmele.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Velké trapisté pivo mahagonové barvy s komplexními aromaty sušeného ovoce a koření.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Belgické silné světlé pivo s vysokou fermentací, bohatá pěna a charakteristická suchá hořkost.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Tripel vařený ze tří obilnin (ječmen, pšenice, oves), s aromaty vanilky a ovoce.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Jedinečné trapisté pivo, refermentované divokými kvasinkami, suché a ovocné hořkosti.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Ikonický stout s krémovou pěnou, aromaty kávy a hořké čokolády.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', '100% vyrobeno a zraje na Kubě z místní melasy třtinového cukru. Nos: jemná kytice s doteky dubu, melasy a cukrové třtiny. Dobře vyvážená a komplexní chuť: sladká, jemná a ovocná s lehkou citrusovou nótou. Ideální pro Mojito a Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Zraje v soudcích po bourbonu, tento rum odkrývá chutě kubánského terroir: aromatický tabák, sladké tropické ovoce, melasa, koření a vanilka z nepřetržitého zrání. Výjimečný a delikátní nos s nótami kakaa, vanilky, cedru a jemného tabáku. Intenzivní, kulatá a sametová chuť.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Elegantní mísení rezerv rumu zrajícího až 12 let, převážně v pot still a batch alambiku. Nos: kůra pomeranče, toffee a lékořice. Chuť: nóty fudge, dubu a vanilky pro dlouhý a trvalý závěr. Celosvětová č. 1 v objemu v kategorii super premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Směs pot still a sloupcových rumů zrajících minimálně 12 let v jamajském tropickém klimatu, voda filtrovaná přes vápenec, žádné přidané aromaty. Nos: pražený dub, sušené ovoce a lískový ořech. Chuť: intenzivní kakao, melasa, kůra pomeranče, bohatá vanilka a tóny kávy. Dlouhý, sladkokyselý závěr.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Zemědělský rum AOC Martinik destilovaný z čerstvé třtinové šťávy, zrající 4 roky v soudcích po bourbonu a francouzském dubu. Nos: mokka, kakao, kandovaný pomeranč a vanilkový lusk. Velmi jemná a vyvážená chuť, ohromující nóty dřevnaté vanilky a pražené kokosové ořechy.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Bílý zemědělský rum AOC Martinik, destilovaný v Savalle koloně ze šťávy třtiny pěstované na svazích Mont Pelée. Nos: čerstvá limetka, med, květ třtiny a bílý pepř. Sametová a štědrá chuť. Živá, květinová a ovocná — ideální v Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Hold třem velkým karibským terroir: Barbados (bohatství), Trinidad (jemnost) a Jamajka (struktura). Nos: jemný hnědý cukr, med, kávové zrno, pekárenské koření, vanilka a hřebíček. Biskvitová, sladkokyselá a lehká chuť. Rychlý a rafinovaný závěr. Ideální pro Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Lehký a aromatický rum zrající 1-3 roky v amerických dubových soudcích, filtrovaný přes dřevěné uhlí pro charakteristickou čistotu a jemnost. Nos: květinový a ovocný, nóty pomerančového květu a citrusů. Chuť: lehká, tropické ovoce, lehká sladkost a jemná vanilka. Čistý a svěží závěr.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Produkt nejstarší rumové lihovary na světě (1703). Směs rumů zrajících 5-17 let v soudcích po bourbonu, americké whisky a koňaku. Nos: slaný karamel, pečená fíka, hřebíček a hořká čokoláda. Kulatá a komplexní chuť. Zlatá medaile San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Destilovaný z prvního lisování šťávy čerstvé cukrové třtiny a zrající ve výšce 2300 m metodou Sistema Solera v soudcích po bourbonu, sherry a Pedro Ximénez. Nos: sladký karamel, vanilka, kakao, butterscotch, karamelizované kešu ořechy. Komplexní, štědrá a plnohodnotná chuť: sušené ovoce, meruňka, dub, muškátový oříšek a tabák.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Zraje v soudcích po bourbonu a sherry. Ovocný nos: čerstvá hruška, zelené jablko, med a vanilka. Jemná a lehce krémová chuť s peckovým ovocem, máslem a skořicí. Krátký, sladký závěr.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Ikonická rašelinová single malt z Islaye. Medicinální nos s rašelinou, mořskými řasami a medem Manuka. Sladká a aromatická chuť s nótami toffee, javorového sirupu a hořké čokolády. Dlouhý, dymný závěr.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Zraje v evropských dubových soudcích dříve používaných pro sherry z Jerez. Nos: sušené ovoce, kandovaná kůra pomeranče, dub, zázvor a muškátový oříšek. Chuť: korintské rozinky, zázvorový sirup, skořice a vanilka.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Směs whisky zrajících minimálně 12 let. Nos: tmavé tropické ovoce a vanilka. Chuť: hluboké nóty vyvinuté v dubových soudcích s krémovým toffee. Závěr: jemný, hřejivý kouř — poznávací znamení domu Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Filtrovaný kapku po kapce přes 3 metry javorového uhlí a zrající v nových soudcích z bílého dubu. Vyvážený a kulatý profil s nótami karamelu, vanilky a dřeva, podtržený lehkým ovocným aroma. Pozoruhodná konzistence od lahve k lahvi.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Pšeničný bourbon (červená ozimá pšenice místo žita). Nos: jemný karamel, vanilka, hnědý cukr a květinové nóty. Lehká a hedvábná chuť s karamelem, vanilkou a třešněmi. Suchý závěr s černým pepřem a lehkým dubem.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Trojitě destilovaná irská whiskey, směs pot still a grain. Nos: lehký květinový nádech, kořeněné dřevo a sladké nóty. Chuť: dokonalá rovnováha koření, ořechů, vanilky a lehkých sherry nót. Výjimečně jemná textura.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Směs sladů a obilovin z destiláren Yamazaki, Hakushu a Chita, zrající v 5 typech soudků včetně vzácného dubu Mizunara. Nos: květinový, růže, med, yuzu a santalové dřevo. Hedvábná chuť: bílá broskev, meruňka, mléčná čokoláda a jemné koření.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'První japonská single malt, zrající v amerických, španělských (Oloroso sherry) a japonských dubových soudcích Mizunara. Nos: broskev, ananas, grapefruit a jasmín. Ovocná a kořeněná chuť: meruňka, kokos, hřebíček a kadidlo z dubu Mizunara.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Ikonická pobřežní single malt, jedna z Classic Malts Diageo. Nos: teplý a sladký, ovocný (zralé peckovice, ovocný koláč) s nótami obilnin a pomeranče, pak lehká slanost a kouř. Hustá a zahalující chuť: ovocný chléb, kůra pomeranče, hřebíček a zelené jablko. Dlouhý závěr, třísloviny hořké čokolády.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'cs', 'Japonská blended whisky od společnosti San Foods Co. v prefektuře Yamanashi. Lehký a květinový nos s ovocnými nótami. Vyvážená chuť mezi dřevatými, květinovými nótami a lehce medovým ovocným nádechem. Jemný a diskrétní závěr. Ideální jako Highball s perlivou vodou a citrónovou kůrou.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
