import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, Modal, View, TouchableOpacity, Platform } from 'react-native';
import { Text } from '../components/Text';
import { scale, verticalScale, moderateScale } from '../lib/responsive';

export type TaverneAlertButton = { text: string; style?: 'cancel' | 'destructive' | 'default'; onPress?: () => void };
type AlertConfig = { title: string; message?: string; buttons: TaverneAlertButton[]; compact?: boolean } | null;

const TaverneAlertContext = createContext<(title: string, message?: string, buttons?: TaverneAlertButton[], options?: { compact?: boolean }) => void>(() => {});

export function useTaverneAlert() {
  return useContext(TaverneAlertContext);
}

export function TaverneAlertProvider({ children }: { children: React.ReactNode }) {
  const [alertConfig, setAlertConfig] = useState<AlertConfig>(null);

  // useCallback : la valeur du Context est directement cette fonction (pas un objet) —
  // sans lui, elle était recréée à chaque render (déclenché par chaque ouverture/fermeture
  // d'alerte via alertConfig), re-render en cascade les 14 écrans consommant
  // useTaverneAlert(). setAlertConfig est stable (garanti par React), donc deps vides
  // suffisent. Audit performance du 07/09/2026.
  const showAlert = useCallback((title: string, message?: string, buttons?: TaverneAlertButton[], options?: { compact?: boolean }) => {
    setAlertConfig({ title, message, buttons: buttons ?? [{ text: 'OK' }], compact: options?.compact });
  }, []);

  const compact = !!alertConfig?.compact && Platform.OS === 'android';

  // Contrairement à Alert.alert() natif (dont l'accessibilité — focus + annonce du titre — est
  // gérée automatiquement par l'OS), cette Modal custom doit le reproduire à la main : sans
  // ça, un utilisateur VoiceOver/TalkBack n'est jamais informé qu'une boîte de dialogue vient
  // d'apparaître (ex. "Supprimer le compte ?"). Audit accessibilité du 07/09/2026.
  useEffect(() => {
    if (alertConfig) {
      AccessibilityInfo.announceForAccessibility(
        alertConfig.message ? `${alertConfig.title}. ${alertConfig.message}` : alertConfig.title
      );
    }
  }, [alertConfig]);

  return (
    <TaverneAlertContext.Provider value={showAlert}>
      {children}
      <Modal visible={!!alertConfig} transparent animationType="fade" onRequestClose={() => setAlertConfig(null)}>
        <View
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: scale(32) }}
          accessibilityViewIsModal
          accessibilityRole="alert"
        >
          <View style={{ backgroundColor: '#1A1208', borderRadius: moderateScale(16), borderWidth: 1.5, borderColor: '#8B6914', padding: moderateScale(24), width: '100%', maxWidth: scale(340) }}>
            <Text style={{ color: '#C8952A', fontFamily: 'Cinzel-Bold', fontSize: compact ? moderateScale(11, 0.3) : moderateScale(13, 0.3), textAlign: 'center', marginBottom: alertConfig?.message ? verticalScale(8) : verticalScale(16) }}>
              {alertConfig?.title}
            </Text>
            {alertConfig?.message && (
              <Text style={{ color: '#E8DCC8', fontFamily: 'Cinzel', fontSize: compact ? moderateScale(9, 0.3) : moderateScale(11, 0.3), textAlign: 'center', lineHeight: compact ? verticalScale(14) : verticalScale(17), marginBottom: verticalScale(16) }}>
                {alertConfig.message}
              </Text>
            )}
            <View style={{ flexDirection: 'row', gap: moderateScale(10), justifyContent: 'center' }}>
              {alertConfig?.buttons.map((btn, i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => { setAlertConfig(null); btn.onPress?.(); }}
                  style={{ flex: 1, borderRadius: moderateScale(10), paddingVertical: moderateScale(8), paddingHorizontal: moderateScale(10), alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: btn.style === 'destructive' ? '#CC4444' : btn.style === 'cancel' ? '#6B5A3A' : '#8B6914', backgroundColor: btn.style === 'destructive' ? '#CC444415' : 'transparent' }}
                  accessibilityRole="button"
                  accessibilityLabel={btn.text}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={{ fontFamily: 'Cinzel-Bold', fontSize: compact ? moderateScale(9, 0.3) : moderateScale(11, 0.3), textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false, width: '100%', color: btn.style === 'destructive' ? '#CC4444' : btn.style === 'cancel' ? '#9A8060' : '#C8952A' }}>
                    {btn.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </TaverneAlertContext.Provider>
  );
}
