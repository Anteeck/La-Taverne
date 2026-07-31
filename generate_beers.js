const fs = require('fs');

function fixMojibake(str) {
  return str
    .replace(/﻿/g, '')
    .replace(/To ÃL/g, 'To Øl')
    .replace(/CUVÃE/g, 'CUVÉE')
    .replace(/Ã©/g, 'é')
    .replace(/Ã¨/g, 'è')
    .replace(/Ã®/g, 'î')
    .replace(/Ã¢/g, 'â')
    .replace(/Ã»/g, 'û')
    .replace(/Ã´/g, 'ô')
    .replace(/Ã«/g, 'ë')
    .replace(/Ãª/g, 'ê')
    .replace(/Ã¹/g, 'ù')
    .replace(/Ã¯/g, 'ï')
    .replace(/Ã§/g, 'ç')
    .replace(/Ã¶/g, 'ö')
    .replace(/Ã±/g, 'ñ')
    .replace(/Ã¤/g, 'ä')
    .replace(/Ã¼/g, 'ü')
    .replace(/Ã¸/g, 'ø')
    .replace(/Ã¦/g, 'æ')
    .replace(/Ã/g, 'É')
    .replace(/Ã/g, 'Ë')
    .replace(/Ã/g, '');
}
const csvRaw = `ï»¿Nom,Brasserie,Pays,Style,DegrÃ© (%),Couleur
#DIPA,Brasserie To ÃL,Danemark,Double IPA,8.7,Blonde
#IPA,Brasserie To ÃL,Danemark,IPA,5.9,Blonde
#SIPA,Brasserie To ÃL,Danemark,Sesso IPA,4.7,Blonde
1664 Blonde,Brasserie Kronenbourg,France,Lager,5.5,Blonde
1664 Blonde Sans Alcool,Brasserie Kronenbourg,France,Lager,0.0,Blonde
1664 Blanc,Brasserie Kronenbourg,France,Blanche,5.0,Blanche
1664 Blanc Sans Alcool,Brasserie Kronenbourg,France,Blanche,0.0,Blanche
1664 RosÃ©,Brasserie Kronenbourg,France,FruitÃ©e,4.5,Rouge
1664 Millesime,Brasserie Kronenbourg,France,Lager,6.7,Blonde
1664 Gold,Brasserie Kronenbourg,France,Lager,6.1,Blonde
1664 Fruit Rouge,Brasserie Kronenbourg,France,FruitÃ©e,4.5,Rouge
1664 MÃ»re Myrtille,Brasserie Kronenbourg,France,FruitÃ©e,4.5,Rouge
1984,Brasserie Hoppy Road,France,Saison,6.5,Blonde
2 CAPS Blonde,Brasserie 2 Caps,France,Pale Ale,6.0,Blonde
3 FONTEINEN FRAMBOISE,Brasserie 3 Fonteinen,Belgique,Lambic,6.2,Rouge
3 FONTEINEN GOLDEN BLEND,Brasserie 3 Fonteinen,Belgique,Lambic,7.3,Blonde
3 FONTEINEN HOMMAGE,Brasserie 3 Fonteinen,Belgique,Lambic,5.3,Rouge
3 FONTEINEN HOMMAGE FRAMBOISE,Brasserie 3 Fonteinen,Belgique,Lambic,5.8,Rouge
3 FONTEINEN OUDE GEUZE,Brasserie 3 Fonteinen,Belgique,Lambic,6.5,Blonde
3 FONTEINEN OUDE GEUZE CUVÃE ARMAND & GASTON,Brasserie 3 Fonteinen,Belgique,Lambic,6.1,AmbrÃ©e
3 FONTEINEN OUDE KRIEK,Brasserie 3 Fonteinen,Belgique,Lambic,7.0,Rouge
3 FONTEINEN OUDE KRIEK INTENSE ROOD,Brasserie 3 Fonteinen,Belgique,Lambic,7.0,Rouge
3 MONTS AmbrÃ©e,Brasserie de Saint-Sylvestre,France,BiÃ¨re de Garde,7.5,AmbrÃ©e
3 MONTS Blonde,Brasserie de Saint-Sylvestre,France,BiÃ¨re de Garde,8.5,Blonde
3 MONTS Brassin d'Hiver,Brasserie de Saint-Sylvestre,France,Triple,8.5,Blonde
3 MONTS Saison Fraiche et Florale,Brasserie de Saint-Sylvestre,France,Saison,6.5,Blonde
3 MONTS Blonde HÃ©ritage Houblon,Brasserie de Saint-Sylvestre,France,Belgian Pale Ale,7.0,Blonde
3 MONTS Blonde Saisons (2 houblons),Brasserie de Saint-Sylvestre,France,Saison,6.5,Blonde
3 MONTS Blonde,Brasserie de Saint-Sylvestre,France,Triple,9.0,Blonde
3 MONTS Blonde (Grande RÃ©serve),Brasserie de Saint-Sylvestre,France,Triple,9.5,Blonde
3 MONTS IPA,Brasserie de Saint-Sylvestre,France,IPA,5.6,Blonde
3 MONTS Nouvelle,Brasserie de Saint-Sylvestre,France,Saison,7.5,Blonde
3 MONTS Triple,Brasserie de Saint-Sylvestre,France,Triple,9.5,Blonde
3 MONTS CuivrÃ©e,Brasserie de Saint-Sylvestre,France,Amber Ale,7.5,AmbrÃ©e
3 MONTS HÃ©ritage CÃ©rÃ©ales,Brasserie de Saint-Sylvestre,France,Triple,9.0,Blonde
3 MONTS HÃ©ritage Levure,Brasserie de Saint-Sylvestre,France,Strong Ale,8.0,Blonde
3 SchtÃ¨ng Brune,Brasserie Grain d'Orge,Belgique,Stout,6.0,Brune
3 SchtÃ¨ng Blonde,Brasserie Grain d'Orge,Belgique,Belgian Pale Ale,6.3,Blonde
7 LOCOS DDH ,Brasserie La DÃ©bauche,France,Pale Ale,5.5,Blonde
7 LOCOS Tiramisu White,Brasserie La DÃ©bauche,France,Stout,8.0,Blonde
8.6 Original,Brasserie Bavaria,Pays-Bas,Lager,8.6,Blonde
8.6 Blonde,Brasserie Bavaria,Pays-Bas,Lager,5.5,Blonde
8.6 Cherry,Brasserie Bavaria,Pays-Bas,FruitÃ©e,7.2,Rouge
8.6 IPA,Brasserie Bavaria,Pays-Bas,IPA,7.0,Blonde
8.6 Amber,Brasserie Bavaria,Pays-Bas,Lager,7.9,AmbrÃ©e
8.6 Gold,Brasserie Bavaria,Pays-Bas,Lager,6.5,Blonde
8.6 Extreme,Brasserie Bavaria,Pays-Bas,Lager,10.5,Blonde
"8,6 Black",Brasserie Bavaria,Pays-Bas,Stout,7.9,Noire
Abbaye des rocs Brune,Brasserie de l'Abbaye des Rocs,Belgique,Dark Ale,9.0,Brune
Abbaye des rocs triple imperiale ,Brasserie de l'Abbaye des Rocs,Belgique,Triple,10.0,Brune
Achel Blonde,Brasserie d'Achelse Kluis,Belgique,Belgian Strong Ale,8.0,Blonde
ACHILLE Blonde Triple,Brasserie Lilloise,France,Triple,9.0,Blonde
ACHILLE Blonde IPA artisanale au pain,Brasserie Lilloise,France,IPA,5.0,Blonde
Hazy Rider Blonde,Brasserie Hoppy Road,France,NEIPA,6.4,Blonde
Adelardus Dubbel Brune,Brasserie Kerkom,Belgique,Dubbel,7.0,Brune
Adelardus Triple Blonde,Brasserie Kerkom,Belgique,Triple,8.0,Blonde
Adriaen Brouwer Brune,Brasserie Roman,Belgique,Oud Bruin,5.0,Brune
Aecht Schlenkerla Rauchbier MÃ¤rzen ,Brasserie Schlenkerla,Allemagne,Rauchbier,5.1,Noire
Aegir,Brasserie Mont Hardi,France,Double IPA,8.6,Blonde
AeglÃ©,Brasserie Mont Hardi,France,Pastry Sour,6.0,Rouge
Affligem Blonde,Brasserie Heineken,Belgique,Belgian Blonde Ale,6.7,Blonde
Affligem Sans Alcool,Brasserie Heineken,Belgique,Belgian Blonde Ale,0.0,Blonde
Affligem Blonde LÃ¨gere,Brasserie Heineken,Belgique,Belgian Blonde Ale,4.6,Blonde
Affligem AmbrÃ©e,Brasserie Heineken,Belgique,Ale Belge AmbrÃ©e,6.7,AmbrÃ©e
Affligem Triple,Brasserie Heineken,Belgique,Triple,8.5,Blonde
Affligem Fruit Rouge,Brasserie Heineken,Belgique,FruitÃ©e,5.2,Rouge
Affligem Florem,Brasserie Heineken,Belgique,Belgian Blonde Ale,5.5,Blonde
Affligem NoÃªl,Brasserie Heineken,Belgique,BiÃ¨re de NoÃªl,6.2,AmbrÃ©e
Ale De Hardy,Brasseurs du Monde,Canada,Barley Wine,10.5,Brune
Alexandre The Rye Au Chocolat MaÃ®tre PÃ¢tissier,Brasserie Moersleutel,Pays-Bas,Stout,8.0,Noire
All I Want For Chrismas Is Kloug Tarte De Linz,Brasserie Sainte Cru,France,Double,7.5,AmbrÃ©e
All I Want For Xmas Is Klug,Brasserie Sainte Cru,France,Double,7.5,AmbrÃ©e
All The Zest,Brasserie du Grand Paris,France,IPA,6.5,Blonde
All You Need Is,Brasserie Freddo Fox,Espagne,Berliner Weisse,6.0,Rouge
Allow Yourself To Dance,Brasserie Freddo Fox,Espagne,Neipa - Hazy IPA,6.0,Blonde
Alma,Brasserie La DÃ©bauche,France,Session IPA,4.5,Blonde
Althea,Brasserie Galway Bay,Irlande,Pale Ale,4.8,Blonde
Amalur,Brasserie Mont Hardi,France,Sour,6.8,Rouge
AmbrÃ©e Miel,Brasserie Nepo,France,Amber Ale,6.5,AmbrÃ©e
Amburana Mama,Brasserie du Grand Paris,France,Stout,8.0,Noire
Page 24 - Tasty,Brasserie Saint Germain,France,Pale Ale,5.3,Blonde
Effet Papillon,Brasserie Effet Papillon,France,Pale Ale,5.5,Blonde
Ana Hop ,Brasserie Lefebvre,Belgique,Pale Ale,0.4,Blonde
ANOSTEKE Blonde,Brasserie du Pays Flamand,France,Blonde,8.0,Blonde
ANOSTEKE IPA,Brasserie du Pays Flamand,France,IPA,6.0,Blonde
ANOSTEKE Saison,Brasserie du Pays Flamand,France,Saison,6.0,Blonde
ANOSTEKE Extra Stout,Brasserie du Pays Flamand,France,Stout,8.5,Brune
ANOSTEKE Prestige,Brasserie du Pays Flamand,France,BiÃ¨re de Garde,8.0,Blonde
ANOSTEKE Neipa,Brasserie du Pays Flamand,France,NEIPA,5.6,Blonde
Bracine AmbrÃ©e,Brasserie du Pays Flamand,France,Pale Ale,7.0,Blonde
Bracine Wheat IPA,Brasserie du Pays Flamand,France,IPA,6.0,Blonde
Bracine Pale Ale,Brasserie du Pays Flamand,France,Pale Ale,6.0,Blonde
Bracine Triple,Brasserie du Pays Flamand,France,Triple,9.0,Blonde
Anuenue,Brasserie Mont Hardi,France,Sour,4.7,Rouge
Arabier,Brasserie De Dolle Brouwers,Belgique,Belgian Strong Ale,8.0,Blonde
Arcturus,Brasserie Mont Hardi,France,IPA,6.0,Blonde
Ardenne Belle d'EtÃ©,Brasserie Minne,Belgique,Blanche,6.0,Blanche
Ardenne GivrÃ©e,Brasserie Minne,Belgique,BiÃ¨re de NÃ¶el,8.0,AmbrÃ©e
Ardenne Saison,Brasserie Minne,Belgique,Saison,5.5,Blonde
Ardenne Triple,Brasserie Minne,Belgique,Triple,8.5,AmbrÃ©e
La Super Sanglier,Brasserie Minne,Belgique,Belgian Blonde Ale,4.5,Blonde
Arend Triple,Brasserie De Ryck,Belgique,Triple,8.0,Blonde
Arend Brune,Brasserie De Ryck,Belgique,Dubbel,7.5,Brune
Arend Winter,Brasserie De Ryck,Belgique,BiÃ¨re d'Hiver,,Brune
Arend Blonde,Brasserie De Ryck,Belgique,Belgian Blonde Ale,6.0,Blonde
Arever IPA,Brasserie Arever,Belgique,IPA,5.0,AmbrÃ©e
Arever AmbrÃ©e,Brasserie Arever,Belgique,Amber Ale,5.3,AmbrÃ©e
Artemus Blanche Aloha,Brasserie ArtÃ©mus,France,Blanche,5.0,Blanche
Artemus AmbrÃ©e Australe,Brasserie ArtÃ©mus,France,Amber Ale,5.7,AmbrÃ©e
Artemus BorÃ©ale IPA,Brasserie ArtÃ©mus,France,IPA,6.1,Blanche
Artemus Cape Cod IPA,Brasserie ArtÃ©mus,France,IPA,6.3,Blonde
Artemus Isabeau Blonde,Brasserie ArtÃ©mus,France,Pale Ale,6.0,Blonde
Artemus La Petite Demoiselle Blonde,Brasserie ArtÃ©mus,France,Imperial Stout,4.5,Blonde
Atlantean,Brasserie White Hag,Irlande,Neipa,5.4,Blonde
Aubel Double,Brasserie Grain d'Orge,Belgique,Dubbel,6.0,Brune
Aubel Pure,Brasserie Grain d'Orge,Belgique,Saison,5.0,Blonde
Aubel Pomme Cerise,Brasserie Grain d'Orge,Belgique,FruitÃ©e,5.8,Rouge
Aubel Triple,Brasserie Grain d'Orge,Belgique,Triple,9.0,Blonde
Augustijn Blonde,Brasserie Van Steenberge,Belgique,Pale Ale,7.0,Blonde
Augustijn Grand Cru,Brasserie Van Steenberge,Belgique,Belgian Strong Golden Ale,9.0,Blonde
Augustijn Brune,Brasserie Van Steenberge,Belgique,Dubbel,7.5,Brune
Aurora,Brasserie Mont Hardi,France,Wheat Ale,5.5,RosÃ©e
AVERBODE Blonde,Brasserie Huyghe,Belgique,Belgian Pale Ale,7.5,Blonde
Azimut Easy Neipa,Brasserie Azimut,France,NEIPA,5.3,Blonde
Azimut Blanche Lime Basilic,Brasserie Azimut,France,Witbier,4.5,Blanche
Azimut Premium Pils,Brasserie Azimut,France,Italian Pilsner,5.0,Blonde
Azimut Triple Mesure,Brasserie Azimut,France,Triple,8.0,Blonde
Azimut Sesion Atlantique IPA,Brasserie Azimut,France,Witbier/IPA,4.5,Blanche
Azimut American IPA,Brasserie Azimut,France,IPA,6.5,Blonde
Azimut Sarrasin AmbrÃ©e,Brasserie Azimut,France,Amber Ale,6.5,AmbrÃ©e
Azimut Choco Stout,Brasserie Azimut,France,Irish Extra Stout,5.0,Brune
Azimut Fruit Rouge,Brasserie Azimut,France,FruitÃ©e,6.0,Rouge
Bacchus Framboise,Brasserie Van Honsebrouck,Belgique,FruitÃ©e,5.0,Rouge
Bacchus Kriek,Brasserie Van Honsebrouck,Belgique,FruitÃ©e,5.8,Rouge
Bacchus Kriek,Brasserie Van Honsebrouck,Belgique,Flanders Oud Bruin,4.5,Brune
Baden Power Barley Wine,Brasserie O'clock,France,Barley Wine,11.5,AmbrÃ©e
Baden Power Imperial Stout,Brasserie O'clock,France,Imperial Stout,11.0,Noire
Balam,Brasserie Mont Hardi,France,Double IPA,8.3,Blonde
BAM Sakura Blonde,Brasserie BAM,France,Spiced Beer,5.0,Blonde
BAM Tatou Blonde,Brasserie BAM,France,Summer Ale,5.5,Blonde
BAM Hombre AmbrÃ©e,Brasserie BAM,France,American Amber Ale,5.0,AmbrÃ©e
BAM Fish Moi IPA,Brasserie BAM,France,IPA,6.6,Blonde
BAM Paradis DÃ©fendu Blonde,Brasserie BAM,France,American IPA,6.5,Blonde
BAM Nuit Blanche,Brasserie BAM,France,Witbier,5.0,Blanche
BAM Purple Fiesta,Brasserie BAM,France,FruitÃ©e,5.0,Rouge
BAM Igor Perry,Brasserie BAM,France,Stout,9.1,Noire
BAM Chaetophractus Villosus,Brasserie BAM,France,Double IPA,10.0,Blonde
BAPBAP Blanc Bec,Brasserie BAPBAP,France,Blanche,4.5,Blanche
BAPBAP Originale Pale Pale,Brasserie BAPBAP,France,Pale Ale,5.8,Blonde
BAPBAP Vertigo ,Brasserie BAPBAP,France,West Cost IPA,6.0,Blonde
BAPBAP Agent Trouble,Brasserie BAPBAP,France,NEIPA,6.0,Blonde
BAPBAP Septante Neuf,Brasserie BAPBAP,France,Triple,7.9,Blonde
BAPBAP Guinguette,Brasserie BAPBAP,France,IPA,5.8,Blonde
BAPBAP Bang Bang,Brasserie BAPBAP,France,Sans alcool,0.3,Blonde
BAPBAP Faubourg,Brasserie BAPBAP,France,Lager,4.5,Blonde
BAPBAP Sam Sam,Brasserie BAPBAP,France,IPA Sans Alcool,0.4,Blonde
BAPBAP Passerelle,Brasserie BAPBAP,France,Lager,4.5,Blonde
BAPBAP Deux Rives,Brasserie BAPBAP,France,Hefeweizen,4.5,Blanche
BAPBAP CanopÃ©e,Brasserie BAPBAP,France,IPA,5.6,Blonde
Baptist Blanche,Brasserie Van Steenberge,Belgique,Witbier,5.0,Blanche
Baptist IPA ,Brasserie Van Steenberge,Belgique,IPA,6.7,Blonde
Baptist Blonde,Brasserie Van Steenberge,Belgique,Belgian Blonde Ale,5.0,Blonde
Baptist Red,Brasserie Van Steenberge,Belgique,Red Ale,6.2,Rousse
Baptist Saison,Brasserie Van Steenberge,Belgique,Saison,6.5,Blonde
BARBAR Blonde,Brasserie Lefebvre,Belgique,Strong Ale,8.0,Blonde
BARBAR Rouge,Brasserie Lefebvre,Belgique,FruitÃ©e,8.0,Rouge
BARBAR Bok,Brasserie Lefebvre,Belgique,Dark Ale,8.5,Brune
BAVIK Super Pils,Brasserie de Brabandere,Belgique,Pilsner,5.2,Blonde
BAVIK Sans alcool,Brasserie de Brabandere,Belgique,Sans Alcool,0.0,Blonde
BAVIK Super Whit,Brasserie de Brabandere,Belgique,Whitbier,5.0,Blanche
Bayreuther Hell,Brasserie Maisel,Allemagne,Helles,4.9,Blonde
Beck's Blonde,Brasserie Beck's,Allemagne,Pils,4.9,Blonde
Beck's Lemon,Brasserie Beck's,Allemagne,AromatisÃ©e-fruitÃ©e,2.5,Blonde
BEER BERRY Northern Brown Ale ,Brasserie Beer Berry,France,Northern Brown Ale,5.1,AmbrÃ©e
BEER BERRY Ale's Bells,Brasserie Beer Berry,France,Golden Ale,4.5,Blonde
BEER BERRY La Dame Blanche,Brasserie Beer Berry,France,Witbier,5.0,Blanche
BEER BERRY Ruby Tuesday,Brasserie Beer Berry,France,Ruby Mild,3.8,Brune
BEER BERRY Twin,Brasserie Beer Berry,France,Dubbel,6.8,Brune
BEER BERRY xXx,Brasserie Beer Berry,France,Triple,9.0,Blonde
BEER BERRY The Road to Ale,Brasserie Beer Berry,France,IPA,6.5,Blonde
BEER BERRY Raspberry,Brasserie Beer Berry,France,FruitÃ©e,5.8,RosÃ©e
Belgian Kriek Cerise,Brasserie Lefebvre,Belgique,Kriek,5.0,Rouge
BELGIUM PEAK BEER Triple,Brasserie Belgium Peak Beer,Belgique,Triple,8.5,Blonde
BELGOO AmbrÃ©e Bio,Brasserie Belgoo,Belgique,Amber Ale,7.8,AmbrÃ©e
BELGOO Blonde Bio,Brasserie Belgoo,Belgique,Blonde Ale,6.4,Blonde
BELGOO Arboo,Brasserie Belgoo,Belgique,Triple,8.1,AmbrÃ©e
BELGOO Saisonneke,Brasserie Belgoo,Belgique,Saison,4.4,Blonde
BELGOO Magus,Brasserie Belgoo,Belgique,Blonde Ale,6.6,Blonde
BELGOO Luppoo,Brasserie Belgoo,Belgique,IPA,6.5,Blonde
BELGOO Keekebisj,Brasserie Belgoo,Belgique,Strong Ale,8.0,Brune
Pig IPA,Brasserie The Piggy Brewery Compagny,France,Hazy IPA,5.8,Blonde
"Pig Driver 0,0",Brasserie The Piggy Brewery Compagny,France,Sans alcool,0.0,Blonde
Pick Me Up,Brasserie The Piggy Brewery Compagny,France,Session NEIPA,4.5,Blonde
Eroica,Brasserie The Piggy Brewery Compagny,France,NEIPA,6.1,Blonde
Gold Coast,Brasserie The Piggy Brewery Compagny,France,Double NEIPA,8.0,Blonde
Calibre 8,Brasserie The Piggy Brewery Compagny,France,Double IPA,8.0,Blonde
Belle Fleur ,Brasserie De Dochter van de Korenaar,Belgique,IPA,6.0,Blonde
BELLEROSE Blonde,Brasserie Bellerose,France,Blonde Ale,6.5,Blonde
BELLEROSE IPA,Brasserie Bellerose,France,IPA,6.5,Blonde
BELLEROSE NEIPA,Brasserie Bellerose,France,NEIPA,6.5,Blonde
BELLEROSE Hiver,Brasserie Bellerose,France,BiÃ¨re d'Hiver,7.0,AmbrÃ©e
Benediktiner Weissbier NaturtrÃ¼b,Brasserie Bitburger,Allemagne,Weissbier,5.4,Blanche
Benediktiner Weissbier Dunkel,Brasserie Bitburger,Allemagne,Dunkelweizen,5.4,Brune
Benediktiner Weissbier Alkoholfrei,Brasserie Bitburger,Allemagne,Weissbier,0.4,Blanche
Benediktiner Hell,Brasserie Bitburger,Allemagne,Helles,5.0,Blonde
Benediktiner Festbier,Brasserie Bitburger,Allemagne,Festbier,5.8,Blonde
Bernard AmbrÃ©e,Brasserie Bernard,RÃ©publique TchÃ¨que,Lager,5.0,AmbrÃ©e
Bernard Celebration,Brasserie Bernard,RÃ©publique TchÃ¨que,Lager,5.0,Blonde
Bernard Dark,Brasserie Bernard,RÃ©publique TchÃ¨que,Czech Dark Lager,5.0,Noire
Bernard IPA,Brasserie Bernard,RÃ©publique TchÃ¨que,IPA,5.6,Blonde
Bernard Bohemian Ale,Brasserie Bernard,RÃ©publique TchÃ¨que,Czech Pale Lager,8.2,Blonde
Bernard Gluten Free ,Brasserie Bernard,RÃ©publique TchÃ¨que,Gluten-Free Pale Lager,4.9,Blonde
Bernard Free,Brasserie Bernard,RÃ©publique TchÃ¨que,Sans Alcool,0.4,Blonde
Bernard Free Pium,Brasserie Bernard,RÃ©publique TchÃ¨que,Sans Alcool,0.4,Rouge AmbrÃ©e
Bernard Free Grapefruit,Brasserie Bernard,RÃ©publique TchÃ¨que,Sans Alcool,0.4,Blonde
"Bernard Bohemian 3,8%",Brasserie Bernard,RÃ©publique TchÃ¨que,Czech Pale Lager,3.8,Blonde
"Bernard Bohemian 4,5%",Brasserie Bernard,RÃ©publique TchÃ¨que,Czech Pale Lager,4.5,Blonde
Bisous du Sud Saison Abricot Romarin,Brasserie BAPBAP,France,Saison,5.5,Blonde
BLANCHE DE BRUXELLES Blanche,Brasserie Lefebvre,Belgique,Witbier,4.5,Blanche
BLANCHE DE BRUXELLES RosÃ©e,Brasserie Lefebvre,Belgique,Witbier,5.3,RosÃ©e
Bravoure,Brasserie De Dochter van de Korenaar,Belgique,Rauchbier,6.5,Blonde
Brice ,Brasserie Grain d'Orge,Belgique,Belgian Blonde Ale,6.8,Blonde
Canaille,Brasserie Grain d'Orge,Belgique,Blanche,5.2,Blanche
Charbon,Brasserie De Dochter van de Korenaar,Belgique,Stout,7.0,Noire
Crime Passionnel,Brasserie De Dochter van de Korenaar,Belgique,IPA,7.5,Blonde
Dangerousse,Brasserie de Brabandere,Belgique,Rousse,6.5,Rousse
Dekkenek Citra Hop,Brasserie Lefebvre,Belgique,IPA,6.7,Blonde
Embrasse,Brasserie De Dochter van de Korenaar,Belgique,Dark Strong Ale,9.0,Brune
Extase,Brasserie De Dochter van de Korenaar,Belgique,Double IPA,8.5,Blonde
Ezel Blonde,Brasserie de Brabandere,Belgique,Blonde Ale,6.5,Blonde
FLAMINGO Blanche,Brasserie Hoppy Road,France,Berliner Weisse,5.3,Blanche
FLOREFFE Double,Brasserie Lefebvre,Belgique,Dubbel,6.3,Brune
FLOREFFE Blonde,Brasserie Lefebvre,Belgique,Belgian Blonde Ale,6.3,Blonde
FLOREFFE Triple,Brasserie Lefebvre,Belgique,Triple,8.0,Blonde
FLOREFFE Prima Melior,Brasserie Lefebvre,Belgique,Dark Strong Ale,8.0,Brune
Grelotte,Brasserie Grain d'Orge,Belgique,BiÃ¨re de NoÃ«l,9.0,AmbrÃ©e
Hopus,Brasserie Lefebvre,Belgique,Strong Ale,8.3,Blonde
Immortelle Blonde,Brasserie Grain d'Orge,Belgique,Triple,8.6,Blonde
Joup,Brasserie Grain d'Orge,Belgique,Dark Ale,6.8,Brune
KWAREMONT Blonde,Brasserie de Brabandere,Belgique,Blonde Ale,6.6,Blonde
KWAREMONT Sans Alcool,Brasserie de Brabandere,Belgique,Sans Alcool,0.0,Blonde
L'Ensemble,Brasserie De Dochter van de Korenaar,Belgique,Barley Wine,13.0,AmbrÃ©e
La Neuf Blonde,Brasserie de Brabandere,Belgique ,Blonde Ale,5.9,Blonde
La Trouffette Rousse,Brasserie Minne,Belgique,Belgian Amber Ale,7.5,AmbrÃ©e
La Trouffette Blonde,Brasserie Minne,Belgique,Belgian Blonde Ale,6.0,Blonde
Manneken Pils,Brasserie Lefebvre,Belgique,Pilsner,5.0,Blonde
Moeder Overste,Brasserie Lefebvre,Belgique,Triple,8.0,Blonde
Newton,Brasserie Lefebvre,Belgique,Fruit Wheat Beer,3.5,Blanche
NoÃ«l,Brasserie Grain d'Orge,Belgique,BiÃ¨re de NoÃ«l,7.2,AmbrÃ©e
PETRUS Blonde,Brasserie de Brabandere,Belgique,Blonde Ale,6.5,Blonde
PETRUS Double,Brasserie de Brabandere,Belgique,Dubbel,6.5,Brune
PETRUS Triple,Brasserie de Brabandere,Belgique,Triple,8.0,Blonde
PETRUS Red,Brasserie de Brabandere,Belgique,FruitÃ©e,8.5,Rouge
PETRUS Roodbruin,Brasserie de Brabandere,Belgique,Flanders Red Brown Ale,5.5,Rouge/Brun
PETRUS Nitro,Brasserie de Brabandere,Belgique,Quadruple,8.5,Noire
PETRUS Infinitium,Brasserie de Brabandere,Belgique,Oak & Hops Ale,8.0,Brune
Sequoia,Brasserie Grain d'Orge,Belgique,Belgian Blonde Ale,5.8,Blonde
Slutter IPA,Brasserie Grain d'Orge,Belgique,IPA,6.0,AmbrÃ©e
The Pom,Brasserie Grain d'Orge,Belgique,FruitÃ©e,4.8,Blonde
Wieze Triple,Brasserie de Brabandere,Belgique ,Triple,8.5,Blonde
Wittekerke RosÃ©e,Brasserie de Brabandere,Belgique,FruitÃ©e,4.3,Blanche`;

function parseCSVLine(line) {
  const fields = [];
  let cur = '', inQ = false;
  for (const ch of line) {
    if (ch === '"') { inQ = !inQ; }
    else if (ch === ',' && !inQ) { fields.push(cur); cur = ''; }
    else cur += ch;
  }
  fields.push(cur);
  return fields;
}

const fixed = fixMojibake(csvRaw);
const lines = fixed.split('\n').map(l => l.replace(/\r$/, '')).filter(l => l.trim());

const beers = [];
for (let i = 1; i < lines.length; i++) {
  const f = parseCSVLine(lines[i]);
  if (f.length < 4) continue;
  const name = f[0].trim();
  const brand = f[1].trim();
  const country = f[2].trim();
  const type = f[3].trim();
  const abvRaw = (f[4] || '').trim();
  const abv = abvRaw === '' ? null : parseFloat(abvRaw);
  if (!name) continue;
  beers.push({ name, brand, country, type, abv: (abvRaw === '' || isNaN(abv)) ? null : abv });
}

function esc(s) { return (s || '').replace(/'/g, "''"); }

const styleCounters = {};
function getDescription(name, brand, country, type, abv) {
  const t = (type || '').toLowerCase();
  const a = abv || 0;
  const key = t;
  styleCounters[key] = ((styleCounters[key] || 0) + 1) % 3;
  const v = styleCounters[key];

  if (a === 0 || t.includes('sans alcool') || t.includes('alkoholfrei') || t.includes('sans alcohol'))
    return `Version sans alcool de ${brand}, brassée en ${country}. Elle conserve tous les arômes et la saveur caractéristique d'une bière de qualité, sans les effets de l'alcool. Idéale à tout moment de la journée.`;

  if (t.includes('imperial stout'))
    return [`Imperial Stout de ${brand} (${a}%), à la robe noir intense. Arômes profonds de café torréfié, chocolat noir et malt grillé se mêlent en une expérience riche et complexe. Une bière de dégustation qui réchauffe et enveloppe le palais.`,
      `Stout impérial puissant à ${a}% signé ${brand}. Sa couleur noire profonde annonce des saveurs intenses de cacao, de réglisse et de café. Corps épais et finale longue et chaleureuse.`,
      `Imperial Stout brassé en ${country} par ${brand}. Concentré en malts, il dévoile des notes de chocolat fondant, de café et de caramel brûlé. Une bière qui se déguste lentement, comme un dessert liquide.`][v];

  if (t.includes('stout') || t.includes('porter'))
    return [`Stout à ${a}% de ${brand}, originaire de ${country}. Robe noire profonde, mousse crémeuse et arômes de café et de chocolat amer. Une bière ronde et corsée pour les amateurs de bières sombres.`,
      `Bière noire brassée par ${brand}. Notes de malt torréfié, de cacao et de café en tasse. À ${a}%, elle offre un corps plein et une finale longue et sèche.`,
      `${type} de ${brand} (${a}%). Sa couleur ébène et sa mousse tan annoncent des saveurs grillées intenses – café, chocolat noir, caramel – pour une bière généreuse et chaleureuse.`][v];

  if (t.includes('double ipa') || t.includes('imperial ipa') || t.includes('dipa'))
    return [`Double IPA puissante à ${a}% brassée par ${brand} en ${country}. Explosif en houblons, elle déploie des arômes intenses d'agrumes, de fruits tropicaux et de résine. Amertume affirmée pour les amateurs de bières houblonnées.`,
      `DIPA de ${brand} à ${a}% — une bière ambitieuse aux arômes débordants de mangue, de pamplemousse et de pin. Corps plein et amertume franche pour une expérience houblonnée mémorable.`,
      `Double India Pale Ale de ${brand} (${a}%). Double dose de houblons pour des arômes tropicaux et résineux intenses. Fin de bouche longue et amère, signature des grandes DIPA.`][v];

  if (t.includes('neipa') || t.includes('hazy') || t.includes('new england'))
    return [`NEIPA trouble et juteuse à ${a}% brassée par ${brand}. Sa robe dorée et voilée annonce des arômes explosifs de fruits tropicaux – mangue, fruits de la passion, ananas. Amertume douce et texture crémeuse.`,
      `New England IPA de ${brand} (${a}%). Bière non filtrée aux reflets brumeux et aux arômes généreux de jus de fruits. Peu amère, elle séduit par sa rondeur et ses notes juteuses.`,
      `Hazy IPA signée ${brand} en ${country}. Trouble et veloutée à ${a}%, elle offre une explosion aromatique de pêche, d'abricot et d'agrumes. Une IPA moderne et accessible.`][v];

  if (t.includes('west coast ipa'))
    return `West Coast IPA de ${brand} à ${a}%. Style iconique de la côte américaine, sec et très houblonné. Arômes de pin, d'agrumes et de résine avec une amertume franche et une finale sèche.`;

  if (t.includes('session ipa') || t.includes('sesso ipa'))
    return [`Session IPA légère à ${a}% de ${brand}. Toute la générosité aromatique d'une IPA – agrumes, houblons fruités – dans un format plus accessible. Idéale pour se rafraîchir sans se priver de goût.`,
      `IPA de session brassée par ${brand} (${a}%). Houblons aromatiques prononcés pour une bière désaltérante et facile à boire. Parfaite pour les longues soirées entre amis.`,
      `Session IPA de ${brand} — légère en alcool (${a}%) mais généreuse en arômes de fruits tropicaux et d'agrumes. L'IPA que l'on peut déguster plusieurs verres de suite.`][v];

  if (t.includes('ipa'))
    return [`India Pale Ale brassée par ${brand} en ${country} (${a}%). Houblonnage généreux pour des arômes d'agrumes, de fruits tropicaux et une amertume équilibrée. Une référence du style pour les amateurs de bières houblonnées.`,
      `IPA de ${brand} à ${a}%. Notes de pamplemousse, de mangue et de pin en nez, suivies d'une amertume franche et persistante. Corps moyen et finale sèche et rafraîchissante.`,
      `${type} de ${brand} (${a}%). Bière houblonnée en ${country}, arômes floraux et fruités caractéristiques du style. Équilibre entre amertume et douceur maltée pour une bière vive et aromatique.`][v];

  if (t.includes('triple') || t.includes('tripel'))
    return [`Triple brassée par ${brand} en ${country} (${a}%). Robe blonde dorée et effervescente, arômes complexes de fruits, d'épices douces et de levure belge. Une bière puissante et raffinée à déguster avec modération.`,
      `${type} de ${brand} — ${a}% pour une bière blonde forte aux notes de poire, de banane et de coriandre. Finish long et légèrement sucré, typique des grandes triples belges.`,
      `Triple de ${brand} (${a}%). Complexité aromatique remarquable : fruits mûrs, notes épicées et levures expressives. Corps plein et finale douce pour une bière de haute fermentation emblématique.`][v];

  if (t.includes('dubbel') || t.includes('double') && !t.includes('ipa'))
    return [`Dubbel de ${brand} (${a}%) à la robe brun-rouge profonde. Arômes de fruits secs, caramel, raisins et notes épicées. Une bière de caractère, douce et complexe, issue de la tradition brassicole belge.`,
      `${type} signée ${brand} en ${country}. Bière brune forte aux saveurs rondes de pruneaux, de malt caramélisé et de levure fruitée. À ${a}%, elle est généreuse et réconfortante.`,
      `Double de ${brand} (${a}%). Maltée et fruitée, avec des notes de figues, de caramel et d'épices. Une bière belge classique, idéale pour accompagner des plats savoureux.`][v];

  if (t.includes('quadruple') || t.includes('quad'))
    return `Quadruple de ${brand} à ${a}% — l'une des bières les plus puissantes du style belge. Arômes de fruits confits, caramel profond, alcool chaud et épices. Une bière de méditation à savourer en petites quantités.`;

  if (t.includes('barley wine') || t.includes('barleywine'))
    return [`Barley Wine de ${brand} (${a}%) — une bière de haute intensité aux arômes de fruits confits, de caramel brûlé et d'alcool chaleureux. Bière de dégustation par excellence, à siroter comme un digestif.`,
      `${type} brassé en ${country} par ${brand}. À ${a}%, ce vin d'orge concentré révèle des notes de toffee, d'abricot sec, de vanille et de chêne. Finale longue et réchauffante.`][v % 2];

  if (t.includes('saison') || t.includes('farmhouse'))
    return [`Saison brassée par ${brand} en ${country} (${a}%). Bière de ferme belge aux arômes fruités et épicés – notes d'agrumes, de poivre et de levures expressives. Sèche et rafraîchissante, idéale à table.`,
      `${type} de ${brand} (${a}%). Légère et désaltérante, cette saison offre une belle complexité aromatique : fruits, épices, levures. Une bière estivale au caractère affirmé.`,
      `Saison de ${brand} — tradition brassicole de ${country}. À ${a}%, arômes de zeste d'agrumes, de poivre blanc et d'herbes. Finale sèche et vivace, parfaite pour l'apéritif.`][v];

  if (t.includes('lambic') || t.includes('geuze') || t.includes('gueuze'))
    return [`${type} de fermentation spontanée brassée par ${brand} en Belgique. À ${a}%, cette bière ancestrale développe des arômes complexes d'acidité, de funky et de fruits. Une expérience unique pour les amateurs de bières sauvages.`,
      `Bière lambic de ${brand} (${a}%). Fermentée aux levures sauvages, elle offre un profil acide et complexe, avec des notes de fruits, de cuir et de brettanomyces. Un vrai voyage dans la tradition brassicole belge.`,
      `${type} de ${brand} — lambic vieilli en fûts de chêne. Acidité vive, arômes de pomme verte, de raisin et de levures sauvages. Une bière vivante à la personnalité unique.`][v];

  if (t.includes('kriek'))
    return [`Kriek de ${brand} (${a}%), bière lambic aux cerises acidulées. Notes intenses de cerise fraîche et d'acidité rafraîchissante. Équilibre parfait entre douceur fruitée et amertume sauvage.`,
      `${type} de ${brand} — assemblage de lambic et de cerises griottines. À ${a}%, robe rouge rubis et arômes de cerise, de malt acide et de levures sauvages. Rafraîchissante et complexe.`][v % 2];

  if (t.includes('fruitée') || t.includes('fruitee') || t.includes('fruit'))
    return [`Bière fruitée de ${brand} (${a}%) originaire de ${country}. Arômes généreux de fruits frais pour une bière légère, désaltérante et accessible. Idéale pour ceux qui apprécient les saveurs sucrées et fruitées.`,
      `${type} de ${brand} — légère et savoureuse à ${a}%. Fruits en vedette pour une bière fraîche et conviviale, parfaite à l'apéritif ou par temps chaud.`,
      `Bière aux fruits de ${brand} (${a}%). Robe colorée et arômes intenses de fruits pour une bière originale et désaltérante. Une excellente entrée dans l'univers des bières aromatisées.`][v];

  if (t.includes('berliner') || t.includes('gose') || t.includes('sour') || t.includes('pastry sour'))
    return [`${type} acidulée de ${brand} (${a}%). Style acide et rafraîchissant d'inspiration allemande, aux notes de citron, de levure et parfois de fruits. Légère et vivace, elle surprend par sa vivacité.`,
      `Bière acide brassée par ${brand} en ${country}. À ${a}%, ses notes d'acidité franche et d'arômes fruités en font une bière estivale idéale. Désaltérante et originale.`][v % 2];

  if (t.includes('blanche') || t.includes('witbier') || t.includes('white') || t.includes('weizen') || t.includes('weiss') || t.includes('hefeweizen'))
    return [`Bière blanche de ${brand} brassée en ${country} (${a}%). Trouble et légère, elle déploie des arômes d'orange, de coriandre et de levures douces. Rafraîchissante et facile à boire, parfaite pour l'été.`,
      `${type} de ${brand} (${a}%). Notes d'agrumes, de blé et d'épices pour cette bière voilée et effervescente. Idéale bien fraîche pour étancher la soif.`,
      `Blanche brassée par ${brand} en ${country}. À ${a}%, cette bière de froment offre des notes de banane, de girofle et d'orange. Légère, crémeuse et désaltérante.`][v];

  if (t.includes('dunkelweizen') || t.includes('dunkel'))
    return `Dunkelweizen de ${brand} (${a}%). Bière de froment sombre aux arômes de banane, de clou de girofle et de malt caramélisé. Un classique bavarois alliant douceur maltée et effervescence.`;

  if (t.includes('lager') || t.includes('pils') || t.includes('pilsner') || t.includes('pilsen') || t.includes('helles') || t.includes('festbier'))
    return [`Lager de ${brand} brassée en ${country} (${a}%). Blonde, cristalline et légèrement amère, cette bière blonde se boit fraîche pour un maximum de plaisir. Rafraîchissante et accessible, parfaite en toutes occasions.`,
      `${type} de ${brand} (${a}%). Notes de malt doux, de houblon discret et une finale sèche et nette. Une bière de tous les jours, légère et désaltérante.`,
      `Bière blonde filtrée de ${brand} (${a}%). Style lager classique : légèreté, effervescence et légère amertume houblonnée. La valeur sûre pour les soirées conviviales.`][v];

  if (t.includes('rauchbier'))
    return `Rauchbier de ${brand} (${a}%), spécialité de la tradition brassicole allemande. Brassée avec des malts fumés au hêtre, elle dévoile des arômes intenses de fumée, de lard et de caramel. Une bière déroutante et mémorable.`;

  if (t.includes('bière de garde') || t.includes('biere de garde'))
    return [`Bière de Garde brassée par ${brand} dans le Nord (${a}%). Style artisanal du Nord de la France, cette bière ambrée ou blonde révèle des arômes de malt, de levures et de houblon nobles. Complexe et savoureuse.`,
      `${type} de ${brand} (${a}%) — tradition brassicole du Nord de la France. Arômes de céréales, de fruits et de levures expressives. Une bière de caractère à découvrir avec des plats du terroir.`][v % 2];

  if (t.includes('bière de noël') || t.includes('biere de noel') || t.includes("nöel") || t.includes('noël') || t.includes('christmas') || t.includes('hiver'))
    return [`Bière de saison brassée par ${brand} (${a}%). Riche et maltée, elle développe des arômes chauds de caramel, d'épices et de fruits secs. Une bière réconfortante pour les soirées d'hiver.`,
      `${type} de ${brand} (${a}%). Bière de saison festive aux notes de pain d'épices, de fruits confits et de malt doux. Corps plein et finish chaleureux, parfaite pour l'automne et l'hiver.`][v % 2];

  if (t.includes('amber') || t.includes('ambrée') || t.includes('ambree') || t.includes('red ale') || t.includes('rousse'))
    return [`${type} de ${brand} (${a}%) à la robe dorée ambrée. Équilibre harmonieux entre la douceur du malt caramélisé et les notes houblonnées. Arômes de biscuit, de caramel et de fruits rouges. Polyvalente et facile à boire.`,
      `Bière ambrée de ${brand} en ${country} (${a}%). Notes de caramel, de noisette et de houblons floraux pour une bière ronde et équilibrée. Un classique à toujours avoir dans son cellier.`,
      `${type} signée ${brand} (${a}%). Sa teinte cuivrée annonce des saveurs de malt grillé, de caramel et d'abricot. Amertume modérée et finale agréable.`][v];

  if (t.includes('pale ale') || t.includes('golden ale'))
    return [`${type} de ${brand} brassée en ${country} (${a}%). Robe blonde dorée et arômes fruités et houblonnés équilibrés. Bière accessible et versatile, parfaite pour découvrir les ales de qualité.`,
      `Pale Ale de ${brand} (${a}%). Notes d'agrumes, de fleurs et de houblon léger pour une bière blonde équilibrée. Amertume modérée et corps moyen — une bière de référence.`,
      `${type} brassé par ${brand} (${a}%). Houblons aromatiques et malts légers s'associent pour créer une bière fraîche aux notes fruitées et légèrement herbacées. Un incontournable.`][v];

  if (t.includes('strong ale') || t.includes('belgian strong'))
    return [`${type} de ${brand} (${a}%) — bière belge forte aux arômes de levures expressives, de fruits mûrs et d'alcool chaleureux. Complexe et généreuse, elle est à déguster posément.`,
      `Strong Ale de ${brand} en ${country} (${a}%). Notes de poire, de banane et d'épices pour cette bière blonde puissante. La tradition brassicole belge à son meilleur.`][v % 2];

  if (t.includes('oud bruin') || t.includes('flanders') || t.includes('vieille'))
    return `${type} de ${brand} (${a}%) — bière belge vieillie aux saveurs acides et complexes. Notes de cerises, de vinaigre doux et de caramel. Un style traditionnel du terroir belge qui se bonifie avec le temps.`;

  if (t.includes('dubbel') || t.includes('dark ale') || t.includes('brune'))
    return [`Bière brune de ${brand} (${a}%) aux arômes riches de fruits secs, de malt caramélisé et de chocolat. Corps plein et finale douce, typique des bières sombres belges et françaises.`,
      `${type} de ${brand} en ${country} (${a}%). Complexité aromatique remarquable : caramel, pruneaux, levures. Une bière sombre chaleureuse et réconfortante.`][v % 2];

  if (t.includes('witbier') || t.includes('blanche'))
    return `Bière blanche de ${brand} (${a}%). Légère et trouble, aux notes d'orange, de coriandre et de froment. Fraîche et désaltérante, elle est la compagne idéale des repas légers.`;

  // Generic fallback
  return [`${type} brassée par ${brand} en ${country}. À ${a}%, cette bière artisanale exprime le savoir-faire de ses brasseurs à travers des arômes caractéristiques de son style. Une belle découverte pour les amateurs.`,
    `Bière de ${brand} (${a}%) originaire de ${country}. ${type} aux arômes authentiques, fruit d'un brassage soigné. À découvrir pour son caractère et sa personnalité propre.`,
    `${type} de ${brand} — ${a}% d'alcool pour une bière qui reflète les traditions brassicoles de ${country}. Arômes typiques du style pour une dégustation mémorable.`][v];
}

let sql = `-- ⚠️  ATTENTION : ce script supprime toutes les notes utilisateurs liées aux bières existantes !\n`;
sql += `-- Execute dans l'editeur SQL de Supabase.\n\n`;
sql += `BEGIN;\n\n`;
sql += `DELETE FROM user_ratings\n  WHERE drink_id IN (\n    SELECT id FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'beer')\n  );\n\n`;
sql += `DELETE FROM drinks WHERE world_id = (SELECT id FROM worlds WHERE slug = 'beer');\n\n`;
sql += `-- ${beers.length} bieres inserees\n`;
sql += `INSERT INTO drinks (id, world_id, name, brand, country, type, abv, search_name, category, description)\n`;
sql += `SELECT gen_random_uuid(), w.id, v.name, v.brand, v.country, v.type, v.abv::numeric, lower(v.name), 'beer', v.description\n`;
sql += `FROM worlds w\nCROSS JOIN (VALUES\n`;

sql += beers.map(b => {
  const desc = getDescription(b.name, b.brand, b.country, b.type, b.abv);
  return `  ('${esc(b.name)}', '${esc(b.brand)}', '${esc(b.country)}', '${esc(b.type)}', ${b.abv === null ? 'NULL' : b.abv}, '${esc(desc)}')`;
}).join(',\n');

sql += `\n) AS v(name, brand, country, type, abv, description)\nWHERE w.slug = 'beer';\n\nCOMMIT;\n`;

fs.writeFileSync('insert_beers.sql', sql, 'utf8');
console.log(`Genere ${beers.length} bieres -> insert_beers.sql`);
// Apercu des 3 premieres
beers.slice(0, 3).forEach(b => console.log(' -', b.name, '|', b.brand, '|', b.abv));
