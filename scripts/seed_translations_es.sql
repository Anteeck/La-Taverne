-- ============================================================
-- SEED translations ES
-- ============================================================

-- ---- BEERS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Cerveza rubia artesanal refermentada en botella, con notas de cítricos, cilantro y levadura.'
FROM drinks WHERE name = 'La Chouffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Cerveza de abadía dorada con aromas afrutados y especiados, y una ligera dulzura malteada.'
FROM drinks WHERE name = 'Leffe Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Cerveza blanca sin filtrar con notas de naranja y cilantro, muy refrescante.'
FROM drinks WHERE name = 'Hoegaarden Blanche'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Lager fresca y ligeramente amarga, icono de la cerveza internacional.'
FROM drinks WHERE name = 'Heineken'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Rubia de abadía certificada, con aromas de miel, frutas y lúpulo floral.'
FROM drinks WHERE name = 'Grimbergen Blonde'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Gran cerveza trapense de color caoba, con complejos aromas de frutas secas y especias.'
FROM drinks WHERE name = 'Chimay Bleue'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Rubia belga fuerte de alta fermentación, espuma generosa y amargor seco distintivo.'
FROM drinks WHERE name = 'Duvel'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Triple elaborada con tres cereales (cebada, trigo, avena), con aromas de vainilla y frutas.'
FROM drinks WHERE name = 'Tripel Karmeliet'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Trapense única, refermentada con levaduras salvajes, con un amargor seco y afrutado.'
FROM drinks WHERE name = 'Orval'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Stout emblemático con espuma cremosa, aromas de café y chocolate negro.'
FROM drinks WHERE name = 'Guinness Draught'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- RUMS ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', '100% elaborado y envejecido en Cuba con melaza de caña de azúcar local. Nariz: ramo suave con toques de roble, melaza y caña. Boca bien equilibrada y compleja: sabor dulce, suave y afrutado con una leve nota cítrica. Ideal para Mojito y Daiquiri.'
FROM drinks WHERE name = 'Havana Club 3 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Envejecido en barricas ex-bourbon, este ron revela los sabores del terroir cubano: tabaco aromático, frutas tropicales dulces, melaza, especias y vainilla. Nariz excepcional con notas de cacao, vainilla, cedro y tabaco suave. Boca intensa, redonda y aterciopelada.'
FROM drinks WHERE name = 'Havana Club 7 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Elegante mezcla de reservas de ron envejecidas hasta 12 años, principalmente en alambique de olla. Nariz: cáscara de naranja, toffee y regaliz. Boca: notas de fudge, roble y vainilla para un final largo y persistente. N°1 mundial en volumen en la categoría súper premium.'
FROM drinks WHERE name = 'Diplomatico Reserva Exclusiva'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Mezcla de rones pot still y columna envejecidos mínimo 12 años en clima tropical jamaicano, agua filtrada en caliza, sin aromas añadidos. Nariz: roble tostado, frutas secas y avellana. Boca: cacao intenso, melaza, cáscara de naranja, vainilla rica y toques de café. Final largo y agridulce.'
FROM drinks WHERE name = 'Appleton Estate 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Ron agrícola AOC Martinica destilado de jugo de caña fresca, envejecido 4 años en barricas ex-bourbon y roble francés. Nariz: moka, cacao, naranja confitada y vainilla. Boca muy suave y equilibrada, notas envolventes de vainilla boscosa y coco tostado.'
FROM drinks WHERE name = 'Rhum Clément VSOP'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Ron agrícola blanco AOC Martinica, destilado en columna tipo Savalle a partir de jugo de caña cultivada en las laderas del monte Pelée. Nariz: lima fresca, miel, flor de caña y pimienta blanca. Boca untuosa y generosa. Vivo, floral y afrutado, ideal en Ti''Punch.'
FROM drinks WHERE name = 'Rhum J.M Blanc 50'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Homenaje a 3 grandes terroirs caribeños: Barbados (riqueza), Trinidad (fineza) y Jamaica (estructura). Nariz: azúcar moreno delicado, miel, grano de café, especias de repostería, vainilla y clavo. Boca abizcochada, agridulce y ligera. Final rápido y refinado. Perfecto para el Daiquiri.'
FROM drinks WHERE name = 'Plantation 3 Stars'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Ron ligero y aromático envejecido 1 a 3 años en barricas de roble americano, filtrado con carbón activo para una pureza y suavidad características. Nariz: floral y afrutado, notas de flor de naranjo y cítricos. Boca: ligera, frutas tropicales, ligera dulzura y vainilla sutil. Final limpio y fresco.'
FROM drinks WHERE name = 'Bacardi Carta Blanca'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Producto de la destilería de ron más antigua del mundo (1703). Mezcla de rones envejecidos 5 a 17 años en barricas de bourbon, whiskey americano y coñac. Nariz: caramelo salado, higo asado, clavo y chocolate negro. Boca redonda y compleja. Medalla de Oro en San Francisco World Spirits 2025.'
FROM drinks WHERE name = 'Mount Gay XO'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Destilado del primer prensado de jugo de caña fresca y envejecido a 2300m de altitud según el Sistema Solera en barricas ex-bourbon, sherry y Pedro Ximénez. Nariz: caramelo suave, vainilla, cacao, butterscotch, anacardos caramelizados. Boca compleja, generosa y con cuerpo: frutas secas, albaricoque, roble, nuez moscada y tabaco.'
FROM drinks WHERE name = 'Zacapa 23'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

-- ---- WHISKIES ----
INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Envejecido en barricas de bourbon y sherry. Nariz frutal: pera fresca, manzana verde, miel y vainilla. Boca suave y ligeramente cremosa con notas de frutas de hueso, mantequilla y canela. Final corto y dulce.'
FROM drinks WHERE name = 'Glenfiddich 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Emblemático single malt turbado de Islay. Nariz medicinal con turba, algas marinas y miel de Manuka. Boca dulce y aromática con notas de toffee, jarabe de arce y chocolate negro. Final largo y ahumado.'
FROM drinks WHERE name = 'Laphroaig 10 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Envejecido en barricas de roble europeo previamente usadas para sherry de Jerez. Nariz: frutas secas, cáscara de naranja confitada, roble, jengibre y nuez moscada. Boca: pasas de Corinto, jarabe de jengibre, canela y vainilla.'
FROM drinks WHERE name = 'Macallan 12 ans Sherry Oak'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Mezcla de whiskies envejecidos mínimo 12 años. Nariz: frutas tropicales oscuras y vainilla. Boca: notas profundas desarrolladas en barricas de roble con toffee cremoso. Final: humo suave y cálido, característico de la casa Johnnie Walker.'
FROM drinks WHERE name = 'Johnnie Walker Black Label'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Filtrado gota a gota a través de 3 metros de carbón de arce y envejecido en barricas de roble blanco nuevo. Perfil equilibrado y redondo con notas de caramelo, vainilla y madera, con un leve aroma afrutado. Consistencia notable de botella en botella.'
FROM drinks WHERE name = 'Jack Daniel''s Old No.7'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Bourbon de trigo (trigo rojo de invierno en lugar de centeno). Nariz: caramelo suave, vainilla, azúcar moreno y notas florales. Boca ligera y sedosa con caramelo, vainilla y cerezas. Final seco con pimienta negra y ligero toque de roble.'
FROM drinks WHERE name = 'Maker''s Mark'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Whiskey irlandés triple destilado, mezcla de pot still y grain. Nariz: ligero toque floral, madera especiada y notas dulces. Boca: equilibrio perfecto entre especias, nueces, vainilla y ligeras notas de sherry. Textura excepcionalmente suave.'
FROM drinks WHERE name = 'Jameson'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Mezcla de maltas y granos de las destilerías Yamazaki, Hakushu y Chita, envejecidos en 5 tipos de barricas, incluido el raro roble Mizunara. Nariz: floral, rosa, miel, yuzu y sándalo. Boca sedosa: melocotón blanco, albaricoque, chocolate con leche y especias suaves.'
FROM drinks WHERE name = 'Hibiki Japanese Harmony'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Primer single malt japonés, envejecido en barricas americanas, españolas (Oloroso sherry) y de roble japonés Mizunara. Nariz: melocotón, piña, pomelo y jazmín. Boca afrutada y especiada: albaricoque, coco, clavo e incienso de roble Mizunara.'
FROM drinks WHERE name = 'Yamazaki 12 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Emblemático single malt costero, uno de los Classic Malts de Diageo. Nariz: cálida y dulce, afrutada (frutas de hueso maduras, pastel de frutas) con notas de cereales y naranja, luego leve salinidad y humo. Boca densa y envolvente: pan de frutas, ralladura de naranja, clavo y manzana verde. Final largo, taninos de chocolate negro.'
FROM drinks WHERE name = 'Oban 14 ans'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;

INSERT INTO drink_translations (drink_id, lang, description)
SELECT id, 'es', 'Whisky japonés mezclado producido por San Foods Co. en la prefectura de Yamanashi. Nariz ligera y floral con notas afrutadas. Boca equilibrada entre notas boscosas, florales y un toque afrutado ligeramente amieleado. Final suave y discreto. Ideal como Highball con agua con gas y una rodaja de limón.'
FROM drinks WHERE name = 'Akanagi'
ON CONFLICT (drink_id, lang) DO UPDATE SET description = EXCLUDED.description;
