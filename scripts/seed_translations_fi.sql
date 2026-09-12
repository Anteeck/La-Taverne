-- ============================================================
-- SEED translations FI
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Käsityöläinen vaalea olut, pullossa jälkikäynyt, sitruksen, korianterin ja hiivan vivahteilla.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kultainen luostarolut hedelmäisillä ja mausteisilla aromilla sekä hienolla mallasmakeudella.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Suodattamaton vehnäolut appelsiinin ja korianterin vivahteilla, erittäin raikastava.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Raikas ja hieman karvas lager, kansainvälisen oluen ikoni.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Sertifioitu luostarivaalea hunajan, hedelmän ja kukkaishumalanvivahteilla.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Suuri trappistilainen olut mahonginvärisellä robella ja monimutkaisilla kuivattujen hedelmien ja mausteiden aromilla.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Belgialainen vahva vaalea korkeakäymisolut, runsas vaahto ja tunnusomainen kuiva katkeruus.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Tripel kolmesta viljasta (ohra, vehnä, kaura) valmistettu, vaniljan ja hedelmien aromilla.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Ainutlaatuinen trappistilainen, villihiivoilla jälkikäynyt, kuiva ja hedelmäinen katkeruus.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Ikoninen stout kermaisen vaahdon, kahvin ja tumman suklaan aromilla.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', '100% valmistettu ja kypsytetty Kuubassa paikallisesta ruokosokerimelassista. Nenä: pehmeä bouquet tammen, melassin ja ruokosokerivivahteilla. Hyvin tasapainoinen ja monimutkainen maku: makea, pehmeä ja hedelmäinen, hienolla sitruksisella vivahteella. Ihanteellinen Mojitoon ja Daiquiriin.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Ex-bourbontynnyreissä kypsytetty, tämä rommi paljastaa kuubalaisen terroir''n maut: aromirikasta tupakkaa, makeita trooppisia hedelmiä, melassia, mausteita ja vaniljaa. Poikkeuksellinen ja herkkä nenä kaakaon, vaniljan, setrin ja miedon tupakan vivahteilla. Intensiivinen, pyöreä ja samettinen maku.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Tyylikäs sekoitus enintään 12 vuotta kypsytetyistä rommireserveistä, pääasiassa pot still- ja batch-alambikissa. Nenä: appelsiininkuori, toffee ja lakritsi. Maku: fudge, tammi ja vanilja pitkäksi ja pysyväksi finishiksi. Maailman numero 1 super premium -kategoriassa.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Pot still- ja kolonnirommisekoitus, kypsytetty vähintään 12 vuotta Jamaikan trooppisessa ilmastossa, kalkkikivisuodatettu vesi, ei lisättyjä aromeja. Nenä: paahdettua tammea, kuivattuja hedelmiä ja hasselpähkinää. Maku: intensiivistä kaakaota, melassia, appelsiininkuorta, täyteläistä vaniljaa ja kahvivivahteita. Pitkä, makeanhapan finish.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'AOC Martiniquen maatalousrommi, tislattu tuoreesta ruokosokerimehussa, kypsytetty 4 vuotta ex-bourbon- ja ranskalaisessa tammitynnyreissä. Nenä: mokka, kaakao, sokeroimaton appelsiini ja vaniljapapu. Hyvin pehmeä ja tasapainoinen maku, voittamattomia puisen vaniljan ja paahdettua kookosta vivahteita.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'AOC Martiniquen valkoinen maatalousrommi, tislattu Savalle-kolonnissa Mont Peleén rinteillä viljellyn ruokosokerimehusta. Nenä: tuore lime, hunaja, ruokosokerikukka ja valkopippuri. Pehmeä ja antelias maku. Eloisa, kukkainen ja hedelmäinen — ihanteellinen Ti''Punch-juomaan.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kunnianosoitus 3 suurelle Karibian terroir''lle: Barbados (rikkaus), Trinidad (hienous) ja Jamaika (rakenne). Nenä: hieno ruskea sokeri, hunaja, kahvipapu, leivontamausteet, vanilja ja neilikka. Keksimäinen, makeanhapan ja kevyt maku. Nopea ja hienostunut finish. Täydellinen Daiquiriin.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kevyt ja aromaattinen rommi, kypsytetty 1-3 vuotta amerikkalaisissa tammitynnyreissä, suodatettu puuhiilellä tyypillisen puhtauden ja pehmeyden saavuttamiseksi. Nenä: kukkainen ja hedelmäinen, appelsiininkukan ja sitruksen vivahteita. Maku: kevyt, trooppiset hedelmät, lievä makeus ja hienostunut vanilja. Puhdas ja raikas finish.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Maailman vanhimmasta rommitiislaamosta (1703). Sekoitus 5-17 vuotta bourbon-, amerikkalainen whisky- ja konjakitynnyreissä kypsytetyistä rommeista. Nenä: suolainen karamelli, paistettu viikuna, neilikka ja tumma suklaa. Pyöreä ja monimutkainen maku. Kultamitali San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Tislattu tuoreen ruokosokerimehun ensimmäisestä puristuksesta ja kypsytetty 2300 m korkeudessa Sistema Solera -menetelmällä ex-bourbon-, sherry- ja Pedro Ximénez -tynnyreissä. Nenä: makea karamelli, vanilja, kaakao, butterscotch, karamellisoituja cashewpähkinöitä. Monimutkainen, antelias ja täyteläinen maku: kuivattuja hedelmiä, aprikoosia, tammea, muskottipähkinää ja tupakkaa.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kypsytetty bourbon- ja sherrytynnyreissä. Hedelmäinen nenä: tuore päärynä, vihreä omena, hunaja ja vanilja. Pehmeä ja hieman kermainen maku kivennäishedelmillä, voilla ja kanelilla. Lyhyt, makea finish.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Ikoninen turveinen single malt Islaysta. Lääketieteellinen nenä turpeella, merilevillä ja Manuka-hunajalla. Makea ja aromaattinen maku toffeen, vaahterasiirapin ja tumman suklaan vivahteilla. Pitkä, savuinen finish.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kypsytetty eurooppalaisissa tammitynnyreissä, joita käytettiin aiemmin Jerez-sherryyn. Nenä: kuivatut hedelmät, sokeroimaton appelsiininkuori, tammi, inkivääri ja muskottipähkinä. Maku: korinttiset rusinat, inkiväärisiirappi, kaneli ja vanilja.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Sekoitus vähintään 12 vuotta kypsytetyistä whiskeyistä. Nenä: tummat trooppiset hedelmät ja vanilja. Maku: syvät tammitynnyreissä kehittyneet vivahteet kermaisen toffeen kera. Finish: pehmeä, lämmittävä savu — Johnnie Walker -talon tunnusmerkki.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Suodatettu tippa tipalta 3 metrin vaahterahiilen läpi ja kypsytetty uusissa valkotammitynnyreissä. Tasapainoinen ja pyöreä profiili karamellin, vaniljan ja puun vivahteilla, korostettuna kevyellä hedelmäisellä aromilla. Huomattava johdonmukaisuus pullosta toiseen.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Vehnäbourbon (punainen talvivehnä rukiin sijasta). Nenä: pehmeä karamelli, vanilja, ruskea sokeri ja kukkaisia vivahteita. Kevyt ja silkkinen maku karamellilla, vaniljalla ja kirsikoilla. Kuiva finish mustapippurilla ja hienolla tammella.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Kolmesti tislattu irlantilinen whiskey, pot still- ja grain-sekoitus. Nenä: kevyt kukkainen sävy, mausteinen puu ja makeat vivahteet. Maku: täydellinen tasapaino mausteiden, pähkinöiden, vaniljan ja kevyiden sherryvivahteiden välillä. Poikkeuksellisen pehmeä rakenne.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Sekoitus Yamazaki-, Hakushu- ja Chita-tislaamon maltaista ja viljoista, kypsytetty 5 eri tyyppisessä tynnyrissä, mukaan lukien harvinainen Mizunara-tammi. Nenä: kukkainen, ruusu, hunaja, yuzu ja santelipuu. Silkkinen maku: valkoinen persikka, aprikoosi, maitosuklaa ja pehmeät mausteet.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Japanin ensimmäinen single malt, kypsytetty amerikkalaisissa, espanjalaisissa (Oloroso sherry) ja japanilaisissa Mizunara-tammitynnyreissä. Nenä: persikka, ananas, greippi ja jasmiini. Hedelmäinen ja mausteinen maku: aprikoosi, kookos, neilikka ja Mizunara-tammen suitsuke.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Ikoninen rannikko single malt, yksi Diageon Classic Malts -tuotteista. Nenä: lämmin ja makea, hedelmäinen (kypsät kivennäishedelmät, hedelmäkakku) viljan ja appelsiinin vivahteilla, sitten lievä suolaisuus ja savu. Tiivis ja ympäröivä maku: hedelmäleipä, appelsiininkuori, neilikka ja vihreä omena. Pitkä finish, tumman suklaan tanniineja.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'fi', 'Japanilainen blended whisky, jonka valmistaa San Foods Co. Yamanashin prefektuurissa. Kevyt ja kukkainen nenä hedelmäisillä vivahteilla. Tasapainoinen maku puisten, kukkaisten vivahteiden ja hieman hunajan makuisen hedelmäisen sävähdyksen välillä. Pehmeä ja hienovarainen finish. Ihanteellinen Highball-juomana kuohuveden ja sitruunankuoren kanssa.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
