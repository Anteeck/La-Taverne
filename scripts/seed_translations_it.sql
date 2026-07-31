-- ============================================================
-- SEED translations IT
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Birra bionda artigianale rifermentata in bottiglia, con note di agrumi, coriandolo e lievito.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Birra d''abbazia dorata con aromi fruttati e speziati, e una leggera dolcezza maltata.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Birra bianca non filtrata con note di arancia e coriandolo, molto dissetante.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Lager fresca e leggermente amara, icona della birra internazionale.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Bionda d''abbazia certificata, con aromi di miele, frutta e luppolo floreale.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Grande birra trappista dal colore mogano, con complessi aromi di frutta secca e spezie.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Bionda belga forte ad alta fermentazione, schiuma generosa e amaro secco distintivo.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Tripel prodotta con tre cereali (orzo, frumento, avena), con aromi di vaniglia e frutta.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Trappista unica, rifermentata con lieviti selvatici, con un amaro secco e fruttato.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Stout emblematico con schiuma cremosa, aromi di caffè e cioccolato fondente.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Prodotto e invecchiato al 100% a Cuba con melassa di canna da zucchero locale. Naso: bouquet delicato con tocchi di rovere, melassa e canna da zucchero. Palato ben equilibrato e complesso: sapore dolce, morbido e fruttato con una leggera nota agrumata. Ideale per Mojito e Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Invecchiato in botti ex-bourbon, questo rum rivela i sapori del terroir cubano: tabacco aromatico, frutti tropicali dolci, melassa, spezie e vaniglia dall''invecchiamento continuo. Naso eccezionale con note di cacao, vaniglia, cedro e tabacco dolce. Palato intenso, rotondo e vellutato.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Elegante assemblaggio di riserve di rum invecchiate fino a 12 anni, principalmente in pot still e alambicco batch. Naso: scorza d''arancia, toffee e liquirizia. Palato: note di fudge, rovere e vaniglia per un finale lungo e persistente. N°1 mondiale in volume nella categoria super premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Assemblaggio di rum pot still e colonna invecchiati almeno 12 anni nel clima tropicale giamaicano, acqua filtrata su calcare, senza aromi aggiunti. Naso: rovere tostato, frutta secca e nocciola. Palato: cacao intenso, melassa, scorza d''arancia, vaniglia ricca e tocchi di caffè. Finale lungo e agrodolce.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Rum agricolo AOC Martinica distillato da succo di canna fresca, invecchiato 4 anni in botti ex-bourbon e rovere francese. Naso: mocca, cacao, arancia candita e bacca di vaniglia. Palato molto morbido ed equilibrato, con note avvolgenti di vaniglia legnosa e cocco tostato.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Rum agricolo bianco AOC Martinica, distillato in colonna tipo Savalle da succo di canna coltivata sui fianchi del monte Pelée. Naso: lime fresco, miele, fiore di canna e pepe bianco. Palato vellutato e generoso. Vivace, floreale e fruttato, ideale nel Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Omaggio ai 3 grandi terroir caraibici: Barbados (ricchezza), Trinidad (finezza) e Giamaica (struttura). Naso: zucchero di canna delicato, miele, chicco di caffè, spezie da pasticceria, vaniglia e chiodi di garofano. Palato biscottato, agrodolce e leggero. Finale rapido e raffinato. Perfetto per il Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Rum leggero e aromatico invecchiato da 1 a 3 anni in botti di rovere americano, filtrato su carbone di legna per una purezza e morbidezza caratteristiche. Naso: floreale e fruttato, note di fiori d''arancio e agrumi. Palato: leggero, frutti tropicali, leggera dolcezza e vaniglia sottile. Finale pulito e fresco.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Prodotto della distilleria di rum più antica del mondo (1703). Assemblaggio di rum invecchiati da 5 a 17 anni in botti di bourbon, whiskey americano e cognac. Naso: caramello salato, fico arrostito, chiodi di garofano e cioccolato fondente. Palato rotondo e complesso. Medaglia d''Oro San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Distillato dal primo pressaggio di succo di canna fresca e invecchiato a 2300m di altitudine secondo il Sistema Solera in botti ex-bourbon, sherry e Pedro Ximénez. Naso: caramello dolce, vaniglia, cacao, butterscotch, anacardi caramellati. Palato complesso, generoso e corposo: frutta secca, albicocca, rovere, noce moscata e tabacco.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Invecchiato in botti di bourbon e sherry. Naso fruttato: pera fresca, mela verde, miele e vaniglia. Palato morbido e leggermente cremoso con note di frutta a nocciolo, burro e cannella. Finale breve e dolce.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Emblematico single malt torbato di Islay. Naso medicinale con torba, alghe marine e miele di Manuka. Palato dolce e aromatico con note di toffee, sciroppo d''acero e cioccolato fondente. Finale lungo e affumicato.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Invecchiato in botti di rovere europeo precedentemente utilizzate per lo sherry di Jerez. Naso: frutta secca, scorza d''arancia candita, rovere, zenzero e noce moscata. Palato: uvetta di Corinto, sciroppo di zenzero, cannella e vaniglia.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Assemblaggio di whisky invecchiati almeno 12 anni. Naso: frutti tropicali scuri e vaniglia. Palato: note profonde sviluppate in botti di rovere con toffee cremoso. Finale: fumo morbido e caldo, caratteristico della casa Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Filtrato goccia a goccia attraverso 3 metri di carbone di acero e invecchiato in botti di rovere bianco nuovo. Profilo equilibrato e rotondo con note di caramello, vaniglia e legno, sottolineato da un leggero aroma fruttato. Notevole coerenza da una bottiglia all''altra.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Bourbon di frumento (grano rosso invernale al posto della segale). Naso: caramello dolce, vaniglia, zucchero di canna e note floreali. Palato leggero e setoso con caramello, vaniglia e ciliegie. Finale secco con pepe nero e leggero tocco di rovere.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Whiskey irlandese triplo distillato, assemblaggio di pot still e grain. Naso: leggero tocco floreale, legno speziato e note dolci. Palato: perfetto equilibrio tra spezie, noci, vaniglia e leggere note di sherry. Texture eccezionalmente morbida.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Assemblaggio di malti e cereali delle distillerie Yamazaki, Hakushu e Chita, invecchiati in 5 tipi di botti inclusa la rara quercia Mizunara. Naso: floreale, rosa, miele, yuzu e sandalo. Palato setoso: pesca bianca, albicocca, cioccolato al latte e spezie delicate.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Primo single malt giapponese, invecchiato in botti americane, spagnole (Oloroso sherry) e rovere giapponese Mizunara. Naso: pesca, ananas, pompelmo e gelsomino. Palato fruttato e speziato: albicocca, cocco, chiodi di garofano e incenso di rovere Mizunara.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Emblematico single malt costiero, uno dei Classic Malts di Diageo. Naso: caldo e dolce, fruttato (frutta a nocciolo matura, torta di frutta) con note di cereali e arancia, poi leggera salinità e fumo. Palato denso e avvolgente: pane ai frutti, scorza d''arancia, chiodi di garofano e mela verde. Finale lungo, tannini di cioccolato fondente.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'it', 'Blended whisky giapponese prodotto da San Foods Co. nella prefettura di Yamanashi. Naso leggero e floreale con note fruttate. Palato equilibrato tra note legnose, floreali e un tocco fruttato leggermente mielato. Finale morbido e discreto. Ideale come Highball con acqua frizzante e una scorza di limone.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
