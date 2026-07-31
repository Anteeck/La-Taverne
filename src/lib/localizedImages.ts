import { ImageSourcePropType } from 'react-native';
import { Lang } from '../translations';

type ImageMap = Record<Lang, ImageSourcePropType>;

// Pour chaque image traduite, ajouter les versions en/es quand les fichiers seront fournis.
// En attendant, toutes les langues utilisent la version française.

export const textWorldBeer: ImageMap = {
  fr: require('../../assets/Text_world_beer.png'),
  en: require('../../assets/Text_world_beer.png'),
  es: require('../../assets/Text_world_beer.png'),
};

export const textWorldWhisky: ImageMap = {
  fr: require('../../assets/Text_world_whisky.png'),
  en: require('../../assets/Text_world_whisky.png'),
  es: require('../../assets/Text_world_whisky.png'),
};

export const textWorldRhum: ImageMap = {
  fr: require('../../assets/Text_world_rhum.png'),
  en: require('../../assets/Text_world_rhum.png'),
  es: require('../../assets/Text_world_rhum.png'),
};

export const worldButtonBeer: ImageMap = {
  fr: require('../../assets/World_button_beer.png'),
  en: require('../../assets/World_button_beer.png'),
  es: require('../../assets/World_button_beer.png'),
};

export const worldButtonWhisky: ImageMap = {
  fr: require('../../assets/World_button_whisky.png'),
  en: require('../../assets/World_button_whisky.png'),
  es: require('../../assets/World_button_whisky.png'),
};

export const worldButtonRhum: ImageMap = {
  fr: require('../../assets/World_button_Rhum.png'),
  en: require('../../assets/World_button_Rhum.png'),
  es: require('../../assets/World_button_Rhum.png'),
};

export const settingPage: ImageMap = {
  fr: require('../../assets/Setting_page.png'),
  en: require('../../assets/Setting_page.png'),
  es: require('../../assets/Setting_page.png'),
};

export const bannerLaTaverne: ImageMap = {
  fr: require('../../assets/Banner_Taverne.png'),
  en: require('../../assets/Banner_Taverne.png'),
  es: require('../../assets/Banner_Taverne.png'),
};

export function img(map: ImageMap, lang: Lang): ImageSourcePropType {
  return map[lang] ?? map['fr'];
}
