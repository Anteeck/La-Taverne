-- ============================================================
-- SEED translations RO
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Bere blondă artizanală refermentată în sticlă, cu note de citrice, coriandru și drojdie.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Bere de abație aurie cu arome fructate și condimentate și o ușoară dulceață de malț.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Bere albă nefiltrata cu note de portocale și coriandru, foarte răcoritoare.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Lager proaspăt și ușor amar, o icoană a berii internaționale.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Blondă de abație certificată, cu arome de miere, fructe și hamei floral.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Mare bere trapistă de culoare mahon, cu arome complexe de fructe uscate și condimente.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Blondă belgiană tare cu fermentație înaltă, spumă generoasă și amăreală uscată distinctivă.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Tripel fabricată din trei cereale (orz, grâu, ovăz), cu arome de vanilie și fructe.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Trapistă unică, refermentată cu drojdii sălbatice, cu amăreală uscată și fructată.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Stout emblematic cu spumă cremoasă, arome de cafea și ciocolată neagră.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', '100% elaborat și maturat în Cuba din melasă de trestie de zahăr locală. Nas: buchet delicat cu note de stejar, melasă și trestie de zahăr. Gust bine echilibrat și complex: dulce, moale și fructat cu o notă ușoară de citrice. Ideal pentru Mojito și Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Maturat în butoaie ex-bourbon, acest rom dezvăluie aromele terroir-ului cubanez: tutun aromatic, fructe tropicale dulci, melasă, condimente și vanilie. Nas excepțional și delicat cu note de cacao, vanilie, cedru și tutun blând. Gust intens, rotund și catifelat.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Asamblaj elegant de rezerve de rom maturate până la 12 ani, în principal în pot still și alambic batch. Nas: coajă de portocală, toffee și lemn dulce. Gust: note de fudge, stejar și vanilie pentru un final lung și persistent. Nr. 1 mondial ca volum în categoria super premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Asamblaj de romuri pot still și coloană maturate minimum 12 ani în climatul tropical jamaican, apă filtrată prin calcar, fără arome adăugate. Nas: stejar prăjit, fructe uscate și alune. Gust: cacao intensă, melasă, coajă de portocală, vanilie bogată și note de cafea. Final lung, dulce-amar.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Rom agricol AOC Martinique distilat din suc de trestie proaspătă, maturat 4 ani în butoaie ex-bourbon și stejar francez. Nas: mocca, cacao, portocală confiată și baton de vanilie. Gust foarte moale și echilibrat, cu note copleșitoare de vanilie lemnoasă și nucă de cocos prăjită.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Rom agricol alb AOC Martinique, distilat în coloană tip Savalle din suc de trestie cultivată pe versanții Muntelui Pelée. Nas: lămâie verde proaspătă, miere, floare de trestie și piper alb. Gust onctuos și generos. Viu, floral și fructat — ideal în Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Omagiu celor 3 mari terroir-uri caraibiene: Barbados (bogăție), Trinidad (finețe) și Jamaica (structură). Nas: zahăr brun delicat, miere, boabă de cafea, condimente de patiserie, vanilie și cuișoare. Gust biscuitat, dulce-amar și ușor. Final rapid și rafinat. Perfect pentru Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Rom ușor și aromatic maturat 1-3 ani în butoaie de stejar american, filtrat pe cărbune de lemn pentru puritate și delicatețe caracteristice. Nas: floral și fructat, note de floare de portocal și citrice. Gust: ușor, fructe tropicale, dulceață ușoară și vanilie subtilă. Final curat și proaspăt.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Produs al celei mai vechi distilerii de rom din lume (1703). Asamblaj de romuri maturate 5-17 ani în butoaie de bourbon, whiskey american și coniac. Nas: caramel sărat, smochine prăjite, cuișoare și ciocolată neagră. Gust rotund și complex. Medalie de Aur San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Distilat din prima presare a sucului de trestie proaspătă și maturat la 2300m altitudine prin Sistema Solera în butoaie ex-bourbon, sherry și Pedro Ximénez. Nas: caramel dulce, vanilie, cacao, butterscotch, caju caramelizat. Gust complex, generos și plin: fructe uscate, caisă, stejar, nucșoară și tutun.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Maturat în butoaie de bourbon și sherry. Nas fructat: pară proaspătă, măr verde, miere și vanilie. Gust moale și ușor cremos cu fructe cu sâmburi, unt și scorțișoară. Final scurt și dulce.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Single malt turbat emblematic din Islay. Nas medicinal cu turbă, alge marine și miere de Manuka. Gust dulce și aromatic cu note de toffee, sirop de arțar și ciocolată neagră. Final lung și afumat.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Maturat în butoaie de stejar european folosite anterior pentru sherry de Jerez. Nas: fructe uscate, coajă de portocală confiată, stejar, ghimbir și nucșoară. Gust: stafide de Corint, sirop de ghimbir, scorțișoară și vanilie.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Asamblaj de whisky-uri maturate minimum 12 ani. Nas: fructe tropicale întunecate și vanilie. Gust: note profunde dezvoltate în butoaie de stejar cu toffee cremos. Final: fum moale și încălzitor — caracteristic casei Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Filtrat picătură cu picătură prin 3 metri de cărbune de arțar și maturat în butoaie noi de stejar alb. Profil echilibrat și rotund cu note de caramel, vanilie și lemn, subliniat de o ușoară aromă fructată. Consecvență remarcabilă de la sticlă la sticlă.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Bourbon de grâu (grâu roșu de iarnă în loc de secară). Nas: caramel blând, vanilie, zahăr brun și note florale. Gust ușor și mătăsos cu caramel, vanilie și cireșe. Final uscat cu piper negru și o ușoară notă de stejar.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Whiskey irlandez triplu distilat, asamblaj de pot still și grain. Nas: ușoară atingere florală, lemn condimentat și note dulci. Gust: echilibru perfect între condimente, nuci, vanilie și ușoare note de sherry. Textură excepțional de moale.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Asamblaj de malturi și cereale din distileriile Yamazaki, Hakushu și Chita, maturate în 5 tipuri de butoaie inclusiv rarul stejar Mizunara. Nas: floral, trandafir, miere, yuzu și lemn de santal. Gust mătăsos: piersică albă, caisă, ciocolată cu lapte și condimente delicate.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Primul single malt japonez, maturat în butoaie americane, spaniole (Oloroso sherry) și japoneze de stejar Mizunara. Nas: piersică, ananas, grepfrut și iasomie. Gust fructat și condimentat: caisă, nucă de cocos, cuișoare și tămâie de stejar Mizunara.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Single malt costier emblematic, unul din Classic Malts ale Diageo. Nas: cald și dulce, fructat (fructe cu sâmburi coapte, tort de fructe) cu note de cereale și portocale, apoi ușoară sărare și fum. Gust dens și înfășurător: pâine cu fructe, coajă de portocală, cuișoare și măr verde. Final lung, tanini de ciocolată neagră.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ro', 'Whisky japonez blended produs de San Foods Co. în prefectura Yamanashi. Nas ușor și floral cu note fructate. Gust echilibrat între note lemnoase, florale și o atingere fructată ușor mieroasă. Final moale și discret. Ideal ca Highball cu apă carbogazoasă și o coajă de lămâie.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
