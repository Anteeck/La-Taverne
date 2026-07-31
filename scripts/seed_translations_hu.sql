-- ============================================================
-- SEED translations HU
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Kézműves, palackban utóerjesztett szőke sör, citrusos, korianderes és élesztős jegyekkel.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Arany apátsági sör gyümölcsös és fűszeres aromákkal és enyhe maláta édességgel.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Szűretlen búzasör narancsos és korianderes jegyekkel, rendkívül frissítő.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Friss és enyhén keserű lager, a nemzetközi sör ikonja.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Tanúsított apátsági szőke sör méz, gyümölcs és virágos komló aromáival.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Nagy trappista sör mahagóni színű robeval és aszalt gyümölcsök és fűszerek összetett aromáival.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Belga erős szőke sör magas erjesztéssel, bőséges habbal és jellegzetes száraz keserűséggel.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Három gabonából (árpa, búza, zab) főzött tripel, vanília és gyümölcs aromákkal.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Egyedi trappista sör, vad élesztőkkel utóerjesztve, száraz és gyümölcsös keserűséggel.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Ikonikus stout krémes habbal, kávé és étcsokoládé aromákkal.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', '100%-ban Kubában készül és érlelődik helyi cukornádmelaszból. Illat: lágy csokor tölgy, melasz és cukornád érintésekkel. Jól kiegyensúlyozott és összetett ízvilág: édes, lágy és gyümölcsös, enyhe citrusos jegyekkel. Ideális Mojitóhoz és Daiquirihez.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Ex-bourbon hordókban érlelve, ez a rum felfedi a kubai terroir ízvilágát: aromás dohány, édes trópusi gyümölcsök, melasz, fűszerek és vanília. Kivételes és finom illat kakaó, vanília, cédrus és enyhe dohány jegyekkel. Intenzív, kerek és bársonyos ízvilág.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Elegáns keveréke akár 12 évig érlelt rum tartalékoknak, főleg pot still és batch alambikban. Illat: narancshéj, toffee és édesgyökér. Ízvilág: fudge, tölgy és vanília jegyek hosszú és tartós befejezéssel. Világ #1 a super premium kategóriában.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Pot still és kolonnás rumok keveréke, legalább 12 évig érlelve a jamaicai trópusi éghajlaton, mészkőn szűrt víz, hozzáadott aromák nélkül. Illat: pirított tölgy, aszalt gyümölcs és mogyoró. Ízvilág: intenzív kakaó, melasz, narancshéj, gazdag vanília és kávé jegyek. Hosszú, édes-keserű befejezés.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'AOC Martinique mezőgazdasági rum friss cukornédlé desztillálásával, 4 évig ex-bourbon és francia tölgy hordókban érlelve. Illat: mokka, kakaó, kandírozott narancs és vaníliahüvely. Nagyon lágy és kiegyensúlyozott ízvilág, intenzív fás vanília és pirított kókusz jegyekkel.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'AOC Martinique fehér mezőgazdasági rum, Savalle-kolonnában desztillálva a Mont Pelée lejtőin termesztett cukornédbő cukornádlé-ből. Illat: friss lime, méz, cukornád virág és fehér bors. Bársonyos és bőkezű ízvilág. Élénk, virágos és gyümölcsös — ideális Ti''Punch-ban.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Tisztelet 3 nagy karibi terroir iránt: Barbados (gazdagság), Trinidad (finomság) és Jamaica (szerkezet). Illat: finom barna cukor, méz, kávébab, sütési fűszerek, vanília és szegfűszeg. Kekszszerű, édes-keserű és könnyű ízvilág. Gyors és raffinált befejezés. Tökéletes Daiquirihez.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Könnyű és aromás rum, 1-3 évig amerikai tölgy hordókban érlelve, faszénnel szűrve a jellegzetes tisztaság és lágyság érdekében. Illat: virágos és gyümölcsös, narancsvírágjegyek és citrusos ízek. Ízvilág: könnyű, trópusi gyümölcsök, enyhe édesség és finom vanília. Tiszta és friss befejezés.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'A világ legrégebbi rumlepárlójának terméke (1703). Rum keveréke 5-17 évig bourbon-, amerikai whisky- és konjak hordókban érlelve. Illat: sós karamell, sült füge, szegfűszeg és étcsokoládé. Kerek és összetett ízvilág. Arany érem a San Francisco World Spirits 2025-ön.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Friss cukornádlé első sajtolásából desztillálva és 2300 m magasságban Sistema Solera módszerrel ex-bourbon-, sherry- és Pedro Ximénez hordókban érlelve. Illat: édes karamell, vanília, kakaó, butterscotch, karamellizált kesudió. Összetett, bőkezű és testes ízvilág: aszalt gyümölcs, sárgabarack, tölgy, szerecsendió és dohány.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Bourbon és sherry hordókban érlelve. Gyümölcsös illat: friss körte, zöld alma, méz és vanília. Lágy és enyhén krémes ízvilág csonthéjas gyümölcs, vaj és fahéj jegyekkel. Rövid, édes befejezés.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Az Islay ikonikus tőzeges single maltja. Gyógyszerszerű illat tőzeggel, tengeri algákkal és Manuka mézzel. Édes és aromás ízvilág toffee, juhar szirup és étcsokoládé jegyekkel. Hosszú, füstös befejezés.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Korábban Jerez sherry-hez használt európai tölgy hordókban érlelve. Illat: aszalt gyümölcs, kandírozott narancshéj, tölgy, gyömbér és szerecsendió. Ízvilág: korintusi mazsola, gyömbér szirup, fahéj és vanília.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Legalább 12 évig érlelt whiskyek keveréke. Illat: sötét trópusi gyümölcsök és vanília. Ízvilág: tölgy hordókban fejlesztett mély jegyek krémes toffee-val. Befejezés: lágy, melegítő füst — a Johnnie Walker ház védjegye.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Cseppenként szűrve 3 méter juharfaszénen keresztül és új fehér tölgy hordókban érlelve. Kiegyensúlyozott és kerek profil karamell, vanília és fa jegyekkel, enyhe gyümölcsös aromával kiegészítve. Figyelemre méltó következetesség üvegtől üvegig.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Búzabourbon (piros télibúza a rozs helyett). Illat: lágy karamell, vanília, barna cukor és virágos jegyek. Könnyű és selymes ízvilág karamellel, vanília-val és cseresznyével. Száraz befejezés fekete borssal és enyhe tölgy-jegyekkel.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Háromszor lepárolt ír whiskey, pot still és grain keveréke. Illat: enyhe virágos érintés, fűszeres fa és édes jegyek. Ízvilág: tökéletes egyensúly fűszerek, diófélék, vanília és enyhe sherry jegyek között. Kivételesen lágy textúra.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'A Yamazaki, Hakushu és Chita lepárlók maláta és gabona keveréke, 5 féle hordóban érlelve, köztük ritka Mizunara tölgyben. Illat: virágos, rózsa, méz, yuzu és szantálfa. Selymes ízvilág: fehér őszibarack, sárgabarack, tejcsokoládé és lágy fűszerek.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Japán első single maltja, amerikai, spanyol (Oloroso sherry) és japán Mizunara tölgy hordókban érlelve. Illat: őszibarack, ananász, grapefruit és jázmin. Gyümölcsös és fűszeres ízvilág: sárgabarack, kókusz, szegfűszeg és Mizunara tölgy füstölő.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'Ikonikus tengerparti single malt, a Diageo Classic Malts egyike. Illat: meleg és édes, gyümölcsös (érett csonthéjas gyümölcs, gyümölcsös sütemény) gabona és narancs jegyekkel, majd enyhe sósság és füst. Sűrű és burkoló ízvilág: gyümölcskenyér, narancshéj, szegfűszeg és zöld alma. Hosszú befejezés, étcsokoládé tanninjaival.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'hu', 'A San Foods Co. által Yamanashi prefektúrában gyártott japán blended whisky. Könnyű és virágos illat gyümölcsös jegyekkel. Kiegyensúlyozott ízvilág fás, virágos jegyek és enyhén mézes gyümölcsös érintés között. Lágy és diszkrét befejezés. Ideális Highball-ként szénsavas vízzel és citromhéjjal.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
