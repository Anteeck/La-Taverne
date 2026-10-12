import React from 'react';
import { Text as RNText, TextProps, Platform } from 'react-native';

// Android ajoute par défaut un espace invisible au-dessus/en dessous du texte
// (includeFontPadding), qui décale la position verticale du texte par rapport à son cadre —
// contrairement à iOS. Avec une police custom (Cinzel), ça se voit particulièrement (ex. la
// phrase sous "La Taverne" qui paraît décalée sur Android). On désactive ce padding partout,
// une seule fois ici, plutôt que sur chaque <Text> un par un. Aucun effet sur iOS (prop ignorée).
// Signalé et corrigé le 15/09/2026.
const androidStyle = Platform.OS === 'android' ? { includeFontPadding: false } : null;

export const Text = React.forwardRef<RNText, TextProps>(function Text(props, ref) {
  return <RNText ref={ref} {...props} style={[androidStyle, props.style]} />;
});

export default Text;
