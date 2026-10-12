import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Text } from './Text';
import * as Sentry from '@sentry/react-native';
import { scale, verticalScale, moderateScale } from '../lib/responsive';
import { useLang } from '../contexts/LanguageContext';

type Props = { children: React.ReactNode; t: (key: string) => string };
type State = { hasError: boolean };

// Filet de sécurité manquant jusqu'ici (trouvé par l'audit du 05/09/2026) : sans lui, une
// exception de rendu dans N'IMPORTE QUEL composant (même un cas limite pas encore repéré)
// plantait toute l'app avec un écran blanc, sans message ni possibilité de récupération.
// componentDidCatch n'intercepte que les erreurs de RENDU des composants descendants (pas les
// erreurs dans les handlers d'événements/promesses, déjà gérées ailleurs par des try/catch).
class ErrorBoundaryInner extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    if (__DEV__) console.error('ErrorBoundary a intercepté :', error);
    // Sans ça, une erreur de rendu en production ne laissait absolument aucune trace
    // consultable après coup (le console.error ci-dessus est __DEV__ uniquement) — mis en
    // place le 07/09/2026 avec le reporting de crash Sentry (voir App.tsx).
    // try/catch : ce composant est le dernier filet — si captureException lui-même échoue
    // (SDK non initialisé, module natif absent...), l'exception ne doit pas ressortir d'ici,
    // sinon plus aucun filet ne l'intercepte. Audit du 10/09/2026.
    try { Sentry.captureException(error); } catch { /* dernier recours, ne doit jamais lever */ }
  }

  render() {
    if (this.state.hasError) {
      const { t } = this.props;
      return (
        <View style={styles.root}>
          <Text style={styles.title}>{t('errorBoundaryTitle')}</Text>
          <Text style={styles.msg}>{t('errorBoundaryMsg')}</Text>
          <TouchableOpacity style={styles.btn} onPress={() => this.setState({ hasError: false })} activeOpacity={0.85}>
            <Text style={styles.btnText}>{t('errorBoundaryRetryBtn')}</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

// Wrapper fonction : componentDidCatch n'existe qu'en composant classe, mais useLang() est un
// hook — ce wrapper fait le pont pour que l'écran de secours soit traduit comme le reste de
// l'app (ErrorBoundary est monté sous LanguageProvider dans App.tsx). Audit traductions du
// 10/09/2026.
export default function ErrorBoundary({ children }: { children: React.ReactNode }) {
  const { t } = useLang();
  return <ErrorBoundaryInner t={t}>{children}</ErrorBoundaryInner>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0D0A05', alignItems: 'center', justifyContent: 'center', paddingHorizontal: scale(32) },
  title: { color: '#C8952A', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(16, 0.3), textAlign: 'center', marginBottom: verticalScale(12) },
  msg: { color: '#E8DCC8', fontFamily: 'Cinzel', fontSize: moderateScale(12, 0.3), textAlign: 'center', lineHeight: verticalScale(19), marginBottom: verticalScale(24) },
  btn: { borderRadius: moderateScale(10), paddingVertical: moderateScale(12), paddingHorizontal: moderateScale(28), borderWidth: 1.5, borderColor: '#8B6914' },
  btnText: { color: '#C8952A', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(12, 0.3), letterSpacing: 1 },
});
