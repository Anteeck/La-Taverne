-- ============================================================
-- SEED translations RU
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Ремесленное светлое пиво, дображивающее в бутылке, с нотами цитруса, кориандра и дрожжей.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Золотистое монастырское пиво с фруктовым и пряным ароматом и лёгкой солодовой сладостью.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Нефильтрованное пшеничное пиво с нотами апельсина и кориандра, очень освежающее.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Свежий и слегка горький лагер, икона международного пива.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Сертифицированное монастырское светлое пиво с ароматами мёда, фруктов и цветочного хмеля.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Великолепное трапистское пиво красно-коричневого цвета с насыщенными ароматами сухофруктов и пряностей.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Бельгийское крепкое светлое пиво высшего брожения, обильная пена и характерная сухая горечь.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Трипель из трёх злаков (ячмень, пшеница, овёс), с ароматами ванили и фруктов.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Уникальное трапистское пиво, дображивающее с дикими дрожжами, с сухой и фруктовой горечью.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Культовый стаут с кремовой пеной, ароматами кофе и тёмного шоколада.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'На 100% произведён и выдержан на Кубе из местной мелассы сахарного тростника. Нос: мягкий букет с нотами дуба, мелассы и тростника. Хорошо сбалансированный и сложный вкус: сладкий, мягкий и фруктовый с лёгкой цитрусовой нотой. Идеален для Мохито и Дайкири.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Выдержанный в бочках из-под бурбона, этот ром раскрывает ароматы кубинского терруара: ароматный табак, сладкие тропические фрукты, меласса, пряности и ваниль. Исключительный и деликатный нос с нотами какао, ванили, кедра и мягкого табака. Интенсивный, круглый и бархатный вкус.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Элегантный купаж резервных ромов, выдержанных до 12 лет, преимущественно в перегонных кубах типа pot still и пакетном аламбике. Нос: апельсиновая цедра, ириска и лакрица. Вкус: нотки фаджа, дуба и ванили, долгое и стойкое послевкусие. №1 в мире по объёму в категории super premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Купаж ромов pot still и колонной дистилляции, выдержанных минимум 12 лет в ямайском тропическом климате, вода фильтрована через известняк, без добавленных ароматизаторов. Нос: поджаренный дуб, сухофрукты и лесной орех. Вкус: насыщенное какао, меласса, апельсиновая цедра, богатая ваниль и кофейные нотки. Долгое, кисло-сладкое послевкусие.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Сельскохозяйственный ром AOC Мартиника, дистиллированный из свежего сока сахарного тростника, выдержанный 4 года в бочках из-под бурбона и французского дуба. Нос: мокко, какао, цукаты из апельсина и стручок ванили. Очень мягкий и сбалансированный вкус, с подавляющими нотами древесной ванили и поджаренного кокоса.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Белый сельскохозяйственный ром AOC Мартиника, дистиллированный в колонне типа Savalle из сока тростника, выращенного на склонах горы Пеле. Нос: свежий лайм, мёд, цветок тростника и белый перец. Бархатный и щедрый вкус. Живой, цветочный и фруктовый — идеален в Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Дань уважения 3 великим карибским терруарам: Барбадос (богатство), Тринидад (утончённость) и Ямайка (структура). Нос: деликатный коричневый сахар, мёд, кофейное зерно, кондитерские специи, ваниль и гвоздика. Бисквитный, кисло-сладкий и лёгкий вкус. Быстрое и изысканное послевкусие. Идеален для Дайкири.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Лёгкий и ароматный ром, выдержанный 1-3 года в бочках из американского дуба, фильтрованный через древесный уголь для характерной чистоты и мягкости. Нос: цветочный и фруктовый, нотки цветка апельсина и цитрусов. Вкус: лёгкий, тропические фрукты, лёгкая сладость и тонкая ваниль. Чистое и свежее послевкусие.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Продукт старейшей ромовой дистиллерии в мире (1703). Купаж ромов, выдержанных 5-17 лет в бочках из-под бурбона, американского виски и коньяка. Нос: солёная карамель, жареный инжир, гвоздика и тёмный шоколад. Круглый и сложный вкус. Золотая медаль San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Дистиллирован из первого отжима сока свежего сахарного тростника и выдержан на высоте 2300 м методом Sistema Solera в бочках из-под бурбона, хереса и Pedro Ximénez. Нос: нежная карамель, ваниль, какао, баттерскотч, карамелизованные кешью. Сложный, щедрый и насыщенный вкус: сухофрукты, абрикос, дуб, мускатный орех и табак.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Выдержан в бочках из-под бурбона и хереса. Фруктовый нос: свежая груша, зелёное яблоко, мёд и ваниль. Мягкий и слегка кремовый вкус с косточковыми фруктами, маслом и корицей. Короткое, сладкое послевкусие.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Культовый торфяной single malt с острова Айлей. Медицинский нос с торфом, морскими водорослями и мёдом Манука. Сладкий и ароматный вкус с нотами ириски, кленового сиропа и тёмного шоколада. Долгое, дымное послевкусие.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Выдержан в европейских дубовых бочках, ранее использовавшихся для хереса из Хереса. Нос: сухофрукты, цукаты из апельсина, дуб, имбирь и мускатный орех. Вкус: коринфский изюм, имбирный сироп, корица и ваниль.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Купаж виски, выдержанных минимум 12 лет. Нос: тёмные тропические фрукты и ваниль. Вкус: глубокие ноты, развитые в дубовых бочках, с кремовой ириской. Послевкусие: мягкий, согревающий дым — визитная карточка дома Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Фильтрован по капле через 3 метра кленового угля и выдержан в новых бочках из белого дуба. Сбалансированный и круглый профиль с нотами карамели, ванили и дерева, подчёркнутый лёгким фруктовым ароматом. Замечательная стабильность от бутылки к бутылке.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Пшеничный бурбон (красная озимая пшеница вместо ржи). Нос: мягкая карамель, ваниль, коричневый сахар и цветочные нотки. Лёгкий и шелковистый вкус с карамелью, ванилью и вишней. Сухое послевкусие с чёрным перцем и лёгким дубом.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Трижды дистиллированный ирландский виски, купаж pot still и зернового. Нос: лёгкий цветочный акцент, пряная древесина и сладкие нотки. Вкус: идеальный баланс пряностей, орехов, ванили и лёгких хересных нот. Исключительно мягкая текстура.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Купаж солодов и злаков дистиллерий Ямадзаки, Хакусю и Чита, выдержанных в 5 типах бочек, включая редкий дуб Мидзунара. Нос: цветочный, роза, мёд, юдзу и сандаловое дерево. Шелковистый вкус: белый персик, абрикос, молочный шоколад и мягкие пряности.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Первый японский single malt, выдержанный в американских, испанских (Oloroso sherry) и японских бочках из дуба Мидзунара. Нос: персик, ананас, грейпфрут и жасмин. Фруктовый и пряный вкус: абрикос, кокос, гвоздика и благовония дуба Мидзунара.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Культовый прибрежный single malt, один из Classic Malts Diageo. Нос: тёплый и сладкий, фруктовый (спелые косточковые фрукты, фруктовый кекс) с нотами злаков и апельсина, затем лёгкая солёность и дым. Плотный и обволакивающий вкус: фруктовый хлеб, апельсиновая цедра, гвоздика и зелёное яблоко. Долгое послевкусие, танины тёмного шоколада.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'ru', 'Японский купажный виски, произведённый компанией San Foods Co. в префектуре Яманаси. Лёгкий и цветочный нос с фруктовыми нотами. Сбалансированный вкус между древесными, цветочными нотами и лёгким медово-фруктовым акцентом. Мягкое и ненавязчивое послевкусие. Идеален как Highball с газированной водой и цедрой лимона.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
