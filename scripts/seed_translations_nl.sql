-- ============================================================
-- SEED translations NL
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Ambachtelijk blond bier, hergegist op fles, met noten van citrus, koriander en gist.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Goudkleurig abdijbier met fruitige en kruidige aroma''s en een lichte moutzoetheid.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Ongefilterd witbier met noten van sinaasappel en koriander, zeer verfrissend.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Fris en licht bitter lager, icoon van het internationale bier.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Gecertificeerd abdijblond met aroma''s van honing, fruit en bloemige hop.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Groot trappistenbier met een mahoniekleurige robe en complexe aroma''s van gedroogd fruit en specerijen.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Belgisch sterk blond bier met hoge gisting, royaal schuim en karakteristieke droge bitterheid.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Tripel gebrouwen met drie granen (gerst, tarwe, haver), met aroma''s van vanille en fruit.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Unieke trappist, hergegist met wilde gisten, met droge en fruitige bitterheid.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Iconische stout met romig schuim, aroma''s van koffie en pure chocolade.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', '100% geproduceerd en gerijpt in Cuba van lokale suikerrietmelasse. Neus: zacht boeket met tonen van eiken, melasse en suikerriet. Goed gebalanceerde en complexe smaak: zoet, zacht en fruitig met een lichte citrusnoot. Ideaal voor Mojito en Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Gerijpt in ex-bourbonvaten, onthult deze rum de smaken van het Cubaanse terroir: aromatische tabak, zoete tropische vruchten, melasse, kruiden en vanille. Uitzonderlijke en delicate neus met noten van cacao, vanille, ceder en zachte tabak. Intens, rond en fluweelzacht gehemelte.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Elegante blend van rumreserves tot 12 jaar gerijpt, voornamelijk in pot still en batch-alambiek. Neus: sinaasappelschil, toffee en zoethout. Gehemelte: fudge, eiken en vanille voor een lang en aanhoudend einde. Wereldwijd nr. 1 in volume in de super premium categorie.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Blend van pot still en column rums, minimaal 12 jaar gerijpt in het Jamaicaanse tropische klimaat, kalksteen-gefilterd water, geen toegevoegde aroma''s. Neus: geroosterd eiken, gedroogd fruit en hazelnoot. Gehemelte: intense cacao, melasse, sinaasappelschil, rijke vanille en koffietonen. Lang, bitterzoet einde.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'AOC Martinique landbouwrum gedistilleerd van vers suikerrietssap, 4 jaar gerijpt in ex-bourbon en Franse eikenvaten. Neus: mokka, cacao, gekonfijte sinaasappel en vanillepeul. Zeer zacht en evenwichtig gehemelte, overweldigende noten van houtachtige vanille en geroosterde kokosnoot.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'AOC Martinique witte landbouwrum, gedistilleerd in een Savalle-kolomstil van suikerrietssap van de hellingen van de Mont Pelée. Neus: verse limoen, honing, suikerrietbloesem en witte peper. Zacht en royaal gehemelte. Levendig, bloemig en fruitig — ideaal in Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Hulde aan 3 grote Caribische terroirs: Barbados (rijkdom), Trinidad (finesse) en Jamaica (structuur). Neus: delicate bruine suiker, honing, koffieboon, bakspecerijen, vanille en kruidnagel. Biscuitachtig, bitterzoet en licht gehemelte. Snel, verfijnd einde. Perfect voor de Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Lichte en aromatische rum, 1 tot 3 jaar gerijpt in Amerikaanse eikenvaten, gefilterd op houtskool voor karakteristieke zuiverheid en zachtheid. Neus: bloemig en fruitig, noten van sinaasappelbloesem en citrus. Gehemelte: licht, tropisch fruit, lichte zoetheid en subtiele vanille. Schoon en fris einde.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Product van ''s werelds oudste rumstokerij (1703). Blend van rums 5 tot 17 jaar gerijpt in bourbon-, Amerikaans whiskey- en cognacvaten. Neus: gezouten karamel, geroosterde vijg, kruidnagel en pure chocolade. Rond en complex gehemelte. Gouden Medaille San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Gedistilleerd van de eerste persing van vers suikerriet en gerijpt op 2300m hoogte via het Sistema Solera in ex-bourbon-, sherry- en Pedro Ximénez-vaten. Neus: zachte karamel, vanille, cacao, butterscotch, gekaramelliseerde cashewnoten. Complex, royaal en vol gehemelte: gedroogd fruit, abrikoos, eiken, nootmuskaat en tabak.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Gerijpt in bourbon- en sherryvatten. Fruitige neus: verse peer, groene appel, honing en vanille. Zacht en licht romig gehemelte met steenvruchten, boter en kaneelnoten. Kort, zoet einde.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Iconische geturfde single malt uit Islay. Medicinale neus met turf, zeewier en Manuka-honing. Zoet en aromatisch gehemelte met toffee, ahornsiroop en pure chocolade. Lang, rokerig einde.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Gerijpt in Europese eikenvaten die eerder werden gebruikt voor Jerez-sherry. Neus: gedroogd fruit, gekonfijte sinaasappelschil, eiken, gember en nootmuskaat. Gehemelte: Korinthen rozijnen, gembersiroop, kaneel en vanille.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Blend van whisky''s minimaal 12 jaar gerijpt. Neus: donkere tropische vruchten en vanille. Gehemelte: diepe noten ontwikkeld in eikenvaten met romige toffee. Einde: zachte, verwarmende rook — het handelsmerk van het huis Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Druppel voor druppel gefilterd door 3 meter esdoornhoutskool en gerijpt in nieuwe witte eikenvaten. Evenwichtig en rond profiel met noten van karamel, vanille en hout, versterkt door een licht fruitaroma. Opmerkelijke consistentie van fles tot fles.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Tarwebourbon (rood wintergraan in plaats van rogge). Neus: zachte karamel, vanille, bruine suiker en bloemige noten. Licht en zijdezacht gehemelte met karamel, vanille en kersen. Droog einde met zwarte peper en licht eiken.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Driedubbel gedistilleerde Ierse whiskey, een blend van pot still en grain. Neus: licht bloemig tintje, gekruid hout en zoete noten. Gehemelte: perfecte balans tussen kruiden, noten, vanille en lichte sherrytonen. Uitzonderlijk zachte textuur.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Blend van malten en granen van de distilleerderijen Yamazaki, Hakushu en Chita, gerijpt in 5 soorten vaten inclusief de zeldzame Mizunara-eiken. Neus: bloemig, roos, honing, yuzu en sandelhout. Zijdezacht gehemelte: witte perzik, abrikoos, melkchocolade en zachte kruiden.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Japan''s eerste single malt, gerijpt in Amerikaanse, Spaanse (Oloroso sherry) en Japanse Mizunara-eikenvaten. Neus: perzik, ananas, grapefruit en jasmijn. Fruitig en gekruid gehemelte: abrikoos, kokosnoot, kruidnagel en Mizunara-wierook.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Iconische kust-single-malt, een van Diageo''s Classic Malts. Neus: warm en zoet, fruitig (rijp steenfruit, vruchtencake) met graan- en sinaasappelnoten, dan lichte zoutheid en rook. Dicht en omhullend gehemelte: vruchtenbrood, sinaasappelzeste, kruidnagel en groene appel. Lang einde met tannines van pure chocolade.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'nl', 'Japanse blended whisky geproduceerd door San Foods Co. in de prefectuur Yamanashi. Lichte en bloemige neus met fruitige noten. Evenwichtig gehemelte tussen houtachtige, bloemige noten en een licht honigsüß fruitig tintje. Zacht en discreet einde. Ideaal als Highball met spuitwater en een citroenrasp.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
