-- ============================================================
-- SEED translations PL
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Rzemieślnicze piwo jasne refermentowane w butelce, z nutami cytrusów, kolendry i drożdży.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Złociste piwo klasztorne z owocowymi i korzennymi aromatami oraz lekką słodyczą słodową.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Niefiltrowane piwo pszeniczne z nutami pomarańczy i kolendry, bardzo orzeźwiające.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Świeże i lekko gorzkie lager, ikona piwa międzynarodowego.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Certyfikowane piwo klasztorne jasne, aromaty miodu, owoców i kwiatowego chmielu.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Wielkie piwo trapistów o mahoniowej barwie, z kompleksowymi aromatami suszonych owoców i przypraw.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Belgijskie mocne jasne piwo wysoko fermentowane, obfita piana i charakterystyczna sucha goryczka.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Tripel warzony z trzech zbóż (jęczmień, pszenica, owies), z aromatami wanilii i owoców.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Wyjątkowy trapist refermentowany z dzikimi drożdżami, z suchą i owocową goryczką.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Ikoniczny stout z kremową pianą, aromaty kawy i gorzkiej czekolady.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'W 100% wyprodukowany i leżakowany na Kubie z lokalnej melasy trzciny cukrowej. Nos: delikatny bukiet z nutami dębu, melasy i trzciny cukrowej. Dobrze zbalansowane i złożone podniebienie: słodki, łagodny i owocowy smak z lekką nutą cytrusową. Idealny do Mojito i Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Leżakowany w beczkach po bourbonie, ten rum odkrywa smaki kubańskiego terroir: aromatyczny tytoń, słodkie owoce tropikalne, melasa, przyprawy i wanilia. Wyjątkowy i delikatny nos z nutami kakao, wanilii, cedru i łagodnego tytoniu. Intensywne, okrągłe i aksamitne podniebienie.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Eleganckie połączenie rezerw rumu leżakowanego do 12 lat, głównie w alembikach pot still i batch. Nos: skórka pomarańczowa, toffee i lukrecja. Podniebienie: nuty fudge, dębu i wanilii dla długiego i trwałego finiszu. Nr 1 na świecie pod względem wolumenu w kategorii super premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Mieszanka rumów pot still i kolumnowych leżakowanych minimum 12 lat w jamajskim klimacie tropikalnym, woda filtrowana przez wapień, bez dodanych aromatów. Nos: prażony dąb, suszone owoce i orzech laskowy. Podniebienie: intensywne kakao, melasa, skórka pomarańczowa, bogata wanilia i nuty kawy. Długi, słodko-gorzki finisz.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Rolniczy rum AOC Martinika destylowany z soku świeżej trzciny, leżakowany 4 lata w beczkach po bourbonie i francuskim dębie. Nos: mokka, kakao, kandyzowana pomarańcza i laska wanilii. Bardzo łagodne i zrównoważone podniebienie, przytłaczające nuty drzewnej wanilii i prażonego kokosa.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Biały rolniczy rum AOC Martinika, destylowany w kolumnie Savalle z soku trzciny uprawianej na stokach Mont Pelée. Nos: świeża limonka, miód, kwiat trzciny i biały pieprz. Aksamitne i hojne podniebienie. Żywe, kwiatowe i owocowe — idealne w Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Hołd dla 3 wielkich karaibskich terroir: Barbados (bogactwo), Trynidad (finezja) i Jamajka (struktura). Nos: delikatny brązowy cukier, miód, ziarno kawy, przyprawy cukiernicze, wanilia i goździki. Biszkoptowe, słodko-gorzkie i lekkie podniebienie. Szybki i wyrafinowany finisz. Idealny do Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Lekki i aromatyczny rum leżakowany 1-3 lata w beczkach z amerykańskiego dębu, filtrowany na węglu drzewnym dla charakterystycznej czystości i łagodności. Nos: kwiatowy i owocowy, nuty kwiatu pomarańczy i cytrusów. Podniebienie: lekkie, owoce tropikalne, lekka słodycz i subtelna wanilia. Czysty i świeży finisz.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Produkt najstarszej na świecie destylarni rumu (1703). Mieszanka rumów leżakowanych 5-17 lat w beczkach bourbonowych, amerykańskiej whisky i koniaku. Nos: solony karmel, pieczona figa, goździki i gorzka czekolada. Okrągłe i złożone podniebienie. Złoty Medal San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Destylowany z pierwszego tłoczenia soku świeżej trzciny cukrowej i leżakowany na wysokości 2300m metodą Sistema Solera w beczkach po bourbonie, sherry i Pedro Ximénez. Nos: słodki karmel, wanilia, kakao, butterscotch, karmelizowane nerkowce. Złożone, hojne i treściwe podniebienie: suszone owoce, morela, dąb, gałka muszkatołowa i tytoń.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Leżakowany w beczkach bourbonowych i sherry. Owocowy nos: świeża gruszka, zielone jabłko, miód i wanilia. Łagodne i lekko kremowe podniebienie z nutami pestkowych owoców, masła i cynamonu. Krótki, słodki finisz.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Ikoniczny torfowany single malt z Islay. Medyczny nos z torfem, wodorostami morskimi i miodem Manuka. Słodkie i aromatyczne podniebienie z nutami toffee, syropu klonowego i gorzkiej czekolady. Długi, dymny finisz.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Leżakowany w europejskich beczkach dębowych wcześniej używanych do sherry z Jerez. Nos: suszone owoce, skórka kandyzowanej pomarańczy, dąb, imbir i gałka muszkatołowa. Podniebienie: rodzynki korynckie, syrop imbirowy, cynamon i wanilia.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Mieszanka whisky leżakowanych minimum 12 lat. Nos: ciemne owoce tropikalne i wanilia. Podniebienie: głębokie nuty rozwinięte w beczkach dębowych z kremowym toffee. Finisz: łagodny, rozgrzewający dym — charakterystyczny dla domu Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Filtrowany kroplami przez 3 metry węgla klonowego i leżakowany w nowych beczkach z białego dębu. Zrównoważony i okrągły profil z nutami karmelu, wanilii i drewna, podkreślony lekkim owocowym aromatem. Niezwykła spójność od butelki do butelki.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Bourbon pszenny (czerwona pszenica ozima zamiast żyta). Nos: delikatny karmel, wanilia, brązowy cukier i nuty kwiatowe. Lekkie i jedwabiste podniebienie z karmelem, wanilią i wiśniami. Suchy finisz z czarnym pieprzem i lekkim dębem.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Potrójnie destylowana irlandzka whiskey, mieszanka pot still i grain. Nos: lekki kwiatowy akcent, korzenne drewno i słodkie nuty. Podniebienie: doskonała równowaga między przyprawami, orzechami, wanilią i lekkimi nutami sherry. Wyjątkowo gładka tekstura.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Mieszanka słodów i zbóż z destylarni Yamazaki, Hakushu i Chita, leżakowanych w 5 rodzajach beczek, w tym rzadkim dębie Mizunara. Nos: kwiatowy, róża, miód, yuzu i drzewo sandałowe. Jedwabiste podniebienie: biała brzoskwinia, morela, mleczna czekolada i delikatne przyprawy.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Pierwsza japońska single malt, leżakowana w beczkach amerykańskich, hiszpańskich (Oloroso sherry) i japońskim dębie Mizunara. Nos: brzoskwinia, ananas, grejpfrut i jaśmin. Owocowe i korzenne podniebienie: morela, kokos, goździki i kadzidło dębu Mizunara.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Ikonyczna przybrzeżna single malt, jedna z Classic Malts Diageo. Nos: ciepły i słodki, owocowy (dojrzałe owoce pestkowe, tort owocowy) z nutami zbóż i pomarańczy, następnie lekka słoność i dym. Gęste i otulające podniebienie: chleb owocowy, skórka pomarańczy, goździki i zielone jabłko. Długi finisz, taniny gorzkiej czekolady.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'pl', 'Japońska mieszana whisky produkowana przez San Foods Co. w prefekturze Yamanashi. Lekki i kwiatowy nos z owocowymi nutami. Zrównoważone podniebienie między drzewnymi, kwiatowymi nutami a lekko miodowym owocowym akcentem. Łagodny i dyskretny finisz. Idealny jako Highball z wodą gazowaną i skórką cytryny.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
