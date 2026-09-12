import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Switch,
  ImageBackground, Image, Dimensions,
  Animated, ScrollView, Easing, Platform, TextInput, KeyboardAvoidingView, BackHandler,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import Purchases from 'react-native-purchases';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation';
import { supabase } from '../../lib/supabase';
import { withTimeout } from '../../lib/withTimeout';
import { useLang } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCountry } from '../../contexts/CountryContext';
import { isCreatorAccount } from '../../lib/creator';
import { useAudio } from '../../contexts/AudioContext';
import { ACTIVE_LANGUAGES } from '../../config/languages';
import { registerPushToken } from '../../lib/notifications';
import { scale, verticalScale, moderateScale } from '../../lib/responsive';

const LANG_ITEM_H = 37;
const LANG_LIST_H = ACTIVE_LANGUAGES.length * LANG_ITEM_H;

const { width } = Dimensions.get('window');
const CARD_W = width * 0.95;
const CARD_H = CARD_W * 1.32;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

import { useTaverneAlert } from '../../contexts/TaverneAlertContext';

export default function SettingScreen({ navigation }: Props) {
  const showAlert = useTaverneAlert();
  const isMounted = useRef(true);
  useEffect(() => { return () => { isMounted.current = false; }; }, []);
  const { lang, chooseLang, t } = useLang();
  const { user, signOut } = useAuth();
  const { country } = useCountry();
  const isCreator = isCreatorAccount(user?.email);
  const { soundEnabled, setSoundEnabled } = useAudio();
  const { profile } = useAuth();
  const [notifications, setNotifications] = useState(!!profile?.push_token);

  async function handleNotifToggle(value: boolean) {
    setNotifications(value);
    if (!user) return;
    if (value) {
      const token = await registerPushToken(user.id);
      if (!isMounted.current) return;
      if (!token) {
        setNotifications(false);
        showAlert(t('notificationsTitle'), t('enableNotifSettingsMsg'));
      }
    } else {
      try {
        const { error } = await supabase.from('profiles').update({ push_token: null }).eq('id', user.id);
        if (!isMounted.current) return;
        if (error) { setNotifications(true); showAlert(t('error'), t('disableNotifError')); }
      } catch {
        if (!isMounted.current) return;
        setNotifications(true);
        showAlert(t('error'), t('disableNotifError'));
      }
    }
  }
  const [showLangPicker, setShowLangPicker] = useState(false);
  const [contactModal, setContactModal] = useState(false);
  const [contactSubject, setContactSubject] = useState<string | null>(null);
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactAttachment, setContactAttachment] = useState<{ uri: string; fileName: string; base64: string | null } | null>(null);
  const [contactDrinkName, setContactDrinkName] = useState('');
  const [contactDrinkCountry, setContactDrinkCountry] = useState('');
  const [contactDrinkAbv, setContactDrinkAbv] = useState('');
  const isMissingDrink = contactSubject === t('contactMissingDrinkOption');
  // "Boisson non trouvée ?" : seuls photo + nom sont obligatoires (pays/degré/commentaire
  // facultatifs). Les autres rubriques n'ont que le champ commentaire, donc il reste requis.
  const canSendContact = isMissingDrink
    ? !!contactAttachment && !!contactDrinkName.trim()
    : !!contactMessage.trim();

  const contactOptions = [
    t('contactMissingDrinkOption'),
    t('contactPartnershipOption'),
    t('contactReportBugOption'),
    t('contactReportContentOption'),
    t('contactHelpOption'),
  ];

  // Calque absolu (pas une <Modal> RN) : sur iOS, une <Modal> encore visible (même juste
  // fermée, animation de fermeture en cours) bloque l'ouverture de la galerie native juste
  // après (vrai UIViewController modal en cours de transition) — "Contact us" se refermait et
  // ne revenait jamais au clic sur "joindre une photo". Même pattern que tavernDialog dans
  // AddDrinkScreen.tsx et CollectionScreen.tsx. Le guard BackHandler compense la perte
  // d'interception automatique du bouton retour Android que fournissait onRequestClose.
  // Signalé le 10/09/2026.
  useEffect(() => {
    if (!contactModal) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeContact();
      return true;
    });
    return () => sub.remove();
  }, [contactModal]);

  function closeContact() {
    setContactModal(false);
    setContactSubject(null);
    setContactMessage('');
    setContactAttachment(null);
    setContactDrinkName('');
    setContactDrinkCountry('');
    setContactDrinkAbv('');
  }

  async function pickAttachment() {
    // Plus besoin de fermer/rouvrir contactModal ici : ce n'est plus une <Modal> RN mais un
    // calque absolu (voir plus bas), donc plus de conflit avec l'ouverture du picker natif —
    // c'était justement la cause du bug "Contact us se referme et ne revient plus" au clic sur
    // "joindre une photo". Signalé le 10/09/2026.
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
        allowsEditing: false,
      });
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        // Reencode en JPEG : les photos iOS sont souvent en HEIC, que Gmail/Google Photos
        // ne savent pas prévisualiser — on force un format lisible partout avant l'upload.
        const rendered = await ImageManipulator.manipulate(asset.uri).renderAsync();
        const jpeg = await rendered.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
        setContactAttachment({ uri: jpeg.uri, fileName: `photo_${Date.now()}.jpg`, base64: jpeg.base64 ?? null });
      }
    } catch {
      showAlert(t('error'), t('galleryOpenError'));
    }
  }

  async function sendContact() {
    if (!contactSubject || !user || !canSendContact || contactSending) return;
    setContactSending(true);
    let attachment_url: string | null = null;
    if (contactAttachment) {
      try {
        // Base64 → Uint8Array : fiable sur React Native (fetch(uri).blob() sur un
        // fichier local peut silencieusement produire un fichier de 0 octet à l'upload
        // — pas juste échouer, mais réussir avec une image cassée). Si le base64 n'est
        // pas disponible (rare), on envoie le message sans pièce jointe plutôt que de
        // risquer une image corrompue qui aurait l'air d'avoir marché.
        if (contactAttachment.base64) {
          const path = `${user.id}/${Date.now()}.jpg`;
          const binary = atob(contactAttachment.base64);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          // withTimeout : sans lui, un upload qui traîne indéfiniment empêchait ce bloc de
          // jamais atteindre le try/finally de l'envoi ci-dessous (qui remet contactSending à
          // false) — le bouton "Envoyer" restait grisé pour le reste de la session, même après
          // avoir fermé/rouvert la modale. Audit résilience réseau du 07/09/2026.
          const { data: uploadData, error: uploadError } = await withTimeout(
            Promise.resolve(supabase.storage.from('contact-attachments').upload(path, bytes, { contentType: 'image/jpeg' })),
            20000,
          );
          if (!uploadError && uploadData) {
            const { data: urlData } = supabase.storage.from('contact-attachments').getPublicUrl(path);
            attachment_url = urlData.publicUrl;
          }
        }
      } catch { /* continue without attachment */ }
    }
    try {
      const timeout = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('timeout')), 10000)
      );
      // Promise.resolve(...) est indispensable ici : l'objet renvoyé par .insert()
      // n'implémente que .then() (pas .catch()), lui chaîner .catch() directement
      // plante immédiatement (TypeError) — Promise.resolve() en fait une vraie Promise.
      const insertPromise = Promise.resolve(
        supabase.from('contact_messages').insert({
          user_id: user.id,
          user_email: user.email,
          subject: contactSubject,
          message: contactMessage.trim(),
          attachment_url,
          drink_name: isMissingDrink ? contactDrinkName.trim() : null,
          drink_country: isMissingDrink ? (contactDrinkCountry.trim() || null) : null,
          drink_abv: isMissingDrink ? (contactDrinkAbv.trim() || null) : null,
        })
      ).catch((e: any) => ({ error: e }));
      const { error } = await Promise.race([insertPromise, timeout]) as any;
      if (!isMounted.current) return;
      // contactModal n'est plus une <Modal> RN (voir pickAttachment) mais on garde ce
      // close/reopen : afficher showAlert (une vraie <Modal>) par-dessus le calque encore
      // affiché n'a pas de raison de poser problème, mais autant rester cohérent et ne pas
      // perdre le message déjà saisi pendant l'affichage de l'erreur.
      if (error) {
        setContactModal(false);
        showAlert(t('error'), t('sendMessageError'), [{ text: 'OK', onPress: () => setContactModal(true) }]);
      } else {
        closeContact();
        showAlert(t('thanksExcl'), t('messageSentMsg'));
      }
    } catch {
      if (isMounted.current) {
        setContactModal(false);
        showAlert(t('error'), t('sendMessageError'), [{ text: 'OK', onPress: () => setContactModal(true) }]);
      }
    } finally {
      if (isMounted.current) setContactSending(false);
    }
  }
  const langAnim = useRef(new Animated.Value(0)).current;

  const currentLang = ACTIVE_LANGUAGES.find(l => l.code === lang) ?? ACTIVE_LANGUAGES[0];

  const langHeight = langAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, LANG_LIST_H],
  });

  function toggleLangPicker() {
    const next = !showLangPicker;
    setShowLangPicker(next);
    Animated.timing(langAnim, {
      toValue: next ? 1 : 0,
      duration: next ? 350 : 250,
      easing: next ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }


  // Ouvre directement la page native de gestion d'abonnement (App Store/Play Store) — exigé
  // par Apple (guideline 3.1.2 : l'app doit fournir un moyen simple d'accéder à la gestion de
  // l'abonnement). Volontairement minimal : pas de logique de changement de plan côté app, on
  // laisse Apple/Google gérer upgrade/downgrade/résiliation nativement. Demandé le 11/09/2026.
  async function handleManageSubscription() {
    try {
      await Purchases.showManageSubscriptions();
    } catch {
      showAlert(t('error'), t('manageSubscriptionError'));
    }
  }

  async function handleLogout() {
    showAlert(t('signOutTitle'), t('settingsLogoutConfirm'), [
      { text: t('cancel'), style: 'cancel' },
      {
        text: t('signOut'), style: 'destructive', onPress: async () => {
          // Le signOut() du contexte fait aussi setIsRecovering(false) et efface
          // push_token — un appel direct à supabase.auth.signOut() sautait ces deux
          // étapes, et n'avait aucun retour en cas d'échec réseau (déconnexion
          // silencieusement ratée, sans message pour l'utilisateur).
          try { await signOut(); } catch { showAlert(t('error'), t('signOutError')); }
        },
      },
    ], { compact: true });
  }


  return (
    <ImageBackground source={require('../../../assets/Taverne.jpg')} style={styles.container} resizeMode="cover">
      <View style={[StyleSheet.absoluteFill, styles.overlay]} />
      <SafeAreaView style={styles.safe}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>

        <ImageBackground
          source={require('../../../assets/Setting_page.png')}
          style={styles.card}
          resizeMode="stretch"
          imageStyle={styles.cardImage}
        >
          {/* Contenu — commence après le titre "PARAMÈTRES" */}
          {/* cardClip : la bordure visible du parchemin (l'image) s'arrête plus haut que
              CARD_H (marge transparente dans le PNG) — sans cette limite plus basse, le
              contenu poussé par la liste de langues déroulée se cachait bien "quelque part"
              mais après le bas visible du parchemin, donc encore sur le fond en bois. Signalé
              le 12/09/2026. */}
          <View style={styles.cardClip}>
          <View style={styles.cardContent}>

            {/* Groupe des 5 lignes */}
            <View style={styles.rowsGroup}>
              <View>
                <TouchableOpacity style={styles.row} onPress={toggleLangPicker}>
                  <Image source={require('../../../assets/Languages_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowLabel}>{t('settingsLang')}</Text>
                  </View>
                  <Text style={styles.rowValue}>{currentLang.flag} {currentLang.native}</Text>
                  <Text style={styles.rowChevron}>{showLangPicker ? '∧' : '∨'}</Text>
                </TouchableOpacity>

                <View style={{ overflow: 'hidden' }}>
                  <Animated.View style={{ height: langHeight }}>
                    <ScrollView style={styles.langList} showsVerticalScrollIndicator={true}
                      indicatorStyle="white"
                      persistentScrollbar={true} scrollEnabled>
                      {ACTIVE_LANGUAGES.map(l => (
                        <TouchableOpacity
                          key={l.code}
                          style={[styles.langItem, lang === l.code && styles.langItemActive]}
                          onPress={() => { chooseLang(l.code); toggleLangPicker(); }}
                        >
                          <Text style={styles.langItemText}>{l.flag}  {l.native}</Text>
                          {lang === l.code && <Text style={styles.langCheck}>✓</Text>}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  </Animated.View>
                </View>
              </View>

              <View style={[styles.row, Platform.OS === 'ios' ? { marginTop: verticalScale(-6) } : { marginTop: verticalScale(-4) }]}>
                <Image source={require('../../../assets/Notifications_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsNotif')}</Text>
                </View>
                <Switch value={notifications} onValueChange={handleNotifToggle}
                  trackColor={{ false: '#3A2A10', true: '#C8860A' }}
                  thumbColor={notifications ? '#F5A623' : '#888'}
                  style={Platform.OS === 'android' ? { transform: [{ scale: 1.3 }, { translateX: scale(-8) }] } : undefined} />
              </View>

              <View style={[styles.row, Platform.OS === 'android' && { marginTop: verticalScale(-3) }]}>
                <Image source={require('../../../assets/Sound_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsSound')}</Text>
                </View>
                <Switch value={soundEnabled} onValueChange={setSoundEnabled}
                  trackColor={{ false: '#3A2A10', true: '#C8860A' }}
                  thumbColor={soundEnabled ? '#F5A623' : '#888'}
                  style={Platform.OS === 'android' ? { transform: [{ scale: 1.3 }, { translateX: scale(-8) }] } : undefined} />
              </View>

              <TouchableOpacity style={[styles.row, Platform.OS === 'android' && { marginTop: verticalScale(-2) }]} onPress={() => navigation.navigate('Profile')}>
                <Image source={require('../../../assets/Profil_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsAccount')}</Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.row} onPress={() => setContactModal(true)}>
                <Image source={require('../../../assets/Contact_button.png')} style={styles.rowIconImg} resizeMode="contain" />
                <View style={styles.rowInfo}>
                  <Text style={styles.rowLabel}>{t('settingsContact')}</Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              {isCreator && (
                <TouchableOpacity style={styles.row} onPress={() => navigation.navigate('CountrySelection')}>
                  <Text style={styles.rowIconEmoji}>{country === 'France' ? '🇫🇷' : country === 'Belgique' ? '🇧🇪' : '🌍'}</Text>
                  <View style={styles.rowInfo}>
                    <Text style={styles.rowLabel}>Pays</Text>
                  </View>
                  <Text style={styles.rowValue}>{country ?? '—'}</Text>
                  <Text style={styles.rowChevron}>›</Text>
                </TouchableOpacity>
              )}

            </View>

            {/* Bouton disconnect */}
            <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
              <View style={styles.disconnectWrap}>
                <Image source={require('../../../assets/Disconnect_button.png')} style={styles.disconnectBtn} resizeMode="contain" />
                <Text style={styles.disconnectText}>{t('signOut')}</Text>
              </View>
            </TouchableOpacity>

          </View>
          </View>
        </ImageBackground>

        {!!profile?.subscription_plan && (
          // position absolute (pas un simple flow sibling) : `safe` centre son contenu
          // verticalement (justifyContent:'center') — un bloc en flux normal ici agrandit ce
          // qui est centré et pousse le parchemin (donc le mot "PARAMÈTRES" qui y est dessiné)
          // hors de l'alignement calibré avec le Text `pageTitle` (positionné en absolu, lui,
          // à un offset fixe). Signalé le 12/09/2026.
          <View style={styles.manageSubWrap} pointerEvents="box-none">
            <TouchableOpacity
              onPress={handleManageSubscription}
              accessibilityRole="button"
              accessibilityLabel={t('manageSubscriptionBtn')}
              style={styles.manageSubBtn}
            >
              <Text style={styles.manageSubBtnText}>{t('manageSubscriptionBtn')}</Text>
            </TouchableOpacity>
            {/* Texte permanent (pas un popup) : un changement de formule là-bas est différé par
                Apple/Google à la fin de la période déjà payée — sans ce rappel, l'utilisateur ne
                voit rien changer immédiatement et peut croire que son choix n'a pas été pris en
                compte. Demandé le 12/09/2026. */}
            <Text style={styles.manageSubHint}>{t('manageSubscriptionHint')}</Text>
          </View>
        )}

        <Text style={styles.pageTitle}>{t('settingsTitle')}</Text>
      </SafeAreaView>

      {contactModal && (
      <View style={[StyleSheet.absoluteFillObject, { zIndex: 999, elevation: 999 }]}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <TouchableOpacity style={styles.contactOverlay} activeOpacity={1} onPress={closeContact}>
            <TouchableOpacity activeOpacity={1} style={styles.contactBox}>
              <Text style={styles.contactTitle}>
                {contactSubject ?? t('contactUsTitle')}
              </Text>
              {isMissingDrink && (
                <Text style={styles.contactTitleSub}>{t('evenWithAiQuestion')}</Text>
              )}
              <View style={styles.contactDivider} />

              {!contactSubject ? (
                <>
                  {contactOptions.map((opt, i) => (
                    <TouchableOpacity key={i} style={styles.contactOption} onPress={() => setContactSubject(opt)}>
                      <Text style={styles.contactOptionText}>{opt}</Text>
                      <Text style={styles.contactOptionChevron}>›</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity style={styles.contactCancel} onPress={closeContact}>
                    <Text style={styles.contactCancelText}>{t('cancel')}</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  {isMissingDrink && (
                    <View style={styles.contactDrinkFields}>
                      <TextInput
                        style={styles.contactFieldInput}
                        placeholder={t('drinkNamePlaceholder')}
                        placeholderTextColor="rgba(245,236,215,0.35)"
                        value={contactDrinkName}
                        onChangeText={setContactDrinkName}
                        maxLength={120}
                        autoFocus
                      />
                      <View style={styles.contactFieldRow}>
                        <TextInput
                          style={[styles.contactFieldInput, styles.contactFieldHalf]}
                          placeholder={t('contactCountryPlaceholder')}
                          placeholderTextColor="rgba(245,236,215,0.35)"
                          value={contactDrinkCountry}
                          onChangeText={setContactDrinkCountry}
                          maxLength={60}
                        />
                        <TextInput
                          style={[styles.contactFieldInput, styles.contactFieldHalf]}
                          placeholder={t('degreePlaceholder')}
                          placeholderTextColor="rgba(245,236,215,0.35)"
                          value={contactDrinkAbv}
                          onChangeText={setContactDrinkAbv}
                          keyboardType="decimal-pad"
                          maxLength={6}
                        />
                      </View>
                    </View>
                  )}
                  <TextInput
                    style={styles.contactInput}
                    placeholder={t('writeMessagePlaceholder')}
                    placeholderTextColor="rgba(245,236,215,0.35)"
                    multiline
                    value={contactMessage}
                    onChangeText={setContactMessage}
                    maxLength={1000}
                    autoFocus={!isMissingDrink}
                  />
                  <View style={styles.contactAttachRow}>
                    <TouchableOpacity style={styles.contactAttachBtn} onPress={pickAttachment}>
                      <Text style={styles.contactAttachIcon}>📎</Text>
                      <Text style={styles.contactAttachLabel} numberOfLines={1}>
                        {contactAttachment ? contactAttachment.fileName : isMissingDrink ? t('photoRequiredLabel') : t('attachmentLabel')}
                      </Text>
                    </TouchableOpacity>
                    <Text style={styles.contactCharCount}>{contactMessage.length}/1000</Text>
                  </View>
                  {contactAttachment && (
                    <View style={styles.contactAttachPreview}>
                      <Image source={{ uri: contactAttachment.uri }} style={styles.contactAttachThumb} resizeMode="cover" />
                      <TouchableOpacity onPress={() => setContactAttachment(null)} style={styles.contactAttachRemoveBtn} accessibilityRole="button" accessibilityLabel={t('deleteBtn')}>
                        <Text style={styles.contactAttachRemove}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                  <View style={styles.contactActions}>
                    <TouchableOpacity style={styles.contactBackBtn} onPress={() => { setContactSubject(null); setContactMessage(''); }}>
                      <Text style={styles.contactCancelText}>{t('back')}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.contactSendBtn, !canSendContact && { opacity: 0.4 }]}
                      onPress={sendContact}
                      disabled={!canSendContact || contactSending}
                    >
                      <Text style={styles.contactSendText}>{contactSending ? '...' : t('sendBtn')}</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </TouchableOpacity>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </View>
      )}

    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  overlay: { backgroundColor: 'rgba(5,2,0,0.55)' },
  safe: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  backBtn: { position: 'absolute', top: verticalScale(36), left: scale(16), padding: moderateScale(8), zIndex: 10 },
  backText: { color: '#C8A96E', fontSize: moderateScale(24, 0.3) },
  pageTitle: { position: 'absolute', top: Platform.OS === 'android' ? verticalScale(288) : verticalScale(266), left: scale(5), right: 0, textAlign: 'center', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? moderateScale(12, 0.3) : moderateScale(16, 0.3), fontWeight: 'bold', letterSpacing: moderateScale(3), textShadowColor: '#8B6914', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 2, zIndex: 10, transform: Platform.OS === 'android' ? [{ translateX: scale(-2) }] : [] },

  // overflow:'hidden' : quand la liste de langues déroulée pousse le reste du contenu (dont le
  // bouton "Se déconnecter") plus bas que CARD_H, ce contenu doit se cacher derrière le bord du
  // parchemin plutôt que de déborder par-dessus le fond en bois. Signalé le 12/09/2026.
  card: { width: CARD_W, height: CARD_H, overflow: 'hidden' },
  cardClip: { height: CARD_H * 0.88, overflow: 'hidden' },
  cardImage: { borderRadius: moderateScale(12) },

  manageSubWrap: { position: 'absolute', left: 0, right: 0, bottom: Platform.OS === 'android' ? verticalScale(72) : verticalScale(60), alignItems: 'center' },
  manageSubBtn: { paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(20), borderRadius: moderateScale(10), borderWidth: 1, borderColor: 'rgba(200,169,110,0.5)', backgroundColor: 'rgba(10,6,0,0.55)' },
  manageSubBtnText: { color: '#C8A96E', fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), letterSpacing: 0.5, textAlign: 'center', fontFamily: 'Cinzel-Bold' },
  manageSubHint: { marginTop: verticalScale(6), maxWidth: scale(280), color: 'rgba(200,169,110,0.75)', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(12, 0.3), textAlign: 'center', fontFamily: 'Cinzel', lineHeight: Platform.OS === 'android' ? verticalScale(12) : verticalScale(16) },

  cardContent: { flex: 1, paddingHorizontal: scale(26), paddingTop: CARD_H * 0.20, paddingBottom: verticalScale(16), justifyContent: 'space-between' },

  rowsGroup: { gap: Platform.OS === 'android' ? moderateScale(6) : moderateScale(5), marginTop: Platform.OS === 'android' ? verticalScale(22) : verticalScale(30) },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: moderateScale(8), gap: moderateScale(8), backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: moderateScale(8), paddingHorizontal: moderateScale(10) },
  rowIcon: { fontSize: moderateScale(16, 0.3), width: scale(24), textAlign: 'center' },
  rowIconImg: { width: scale(28), height: scale(28) },
  rowIconEmoji: { fontSize: moderateScale(22, 0.3), width: scale(28), textAlign: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { color: '#F5ECD7', fontSize: Platform.OS === 'android' ? moderateScale(10, 0.3) : moderateScale(12, 0.3), fontWeight: '700', letterSpacing: 0.8 },
  rowValue: { color: '#C8A96E', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3) },
  rowChevron: { color: '#C8A96E', fontSize: Platform.OS === 'android' ? moderateScale(13, 0.3) : moderateScale(16, 0.3) },

  divider: { height: verticalScale(5) },

  langList: { backgroundColor: 'rgba(10,5,0,0.92)', borderRadius: moderateScale(8), marginBottom: verticalScale(2) },
  langItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: moderateScale(12), paddingVertical: moderateScale(8) },
  langItemActive: { backgroundColor: 'rgba(200,134,10,0.2)' },
  langItemText: { color: '#F5ECD7', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3) },
  langCheck: { color: '#C8860A', fontSize: Platform.OS === 'android' ? moderateScale(12, 0.3) : moderateScale(14, 0.3) },

  logoutRow: { alignItems: 'center', justifyContent: 'center' },
  disconnectWrap: { width: '95%', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', transform: [{ translateY: verticalScale(-20) }] },
  disconnectBtn: { width: '100%', height: verticalScale(58) },
  disconnectText: { position: 'absolute', color: '#F5ECD7', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(11, 0.3), fontWeight: 'bold', letterSpacing: 0.8, paddingHorizontal: moderateScale(8) },

  contactOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: scale(24) },
  contactBox: { width: '100%', backgroundColor: '#1A0E00', borderRadius: moderateScale(16), borderWidth: 1, borderColor: '#C8A96E', overflow: 'hidden' },
  contactTitle: { fontFamily: 'Cinzel-Bold', fontSize: moderateScale(13, 0.3), color: '#C8A96E', textAlign: 'center', paddingVertical: moderateScale(16), letterSpacing: 1.5, paddingHorizontal: moderateScale(16) },
  contactDivider: { height: 1, backgroundColor: 'rgba(200,169,110,0.3)', marginHorizontal: scale(16) },
  contactOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: moderateScale(20), paddingVertical: moderateScale(14), borderBottomWidth: 1, borderBottomColor: 'rgba(200,169,110,0.15)' },
  contactOptionText: { fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), color: '#F5ECD7' },
  contactOptionSub: { fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(8, 0.3) : moderateScale(9, 0.3), color: 'rgba(200,169,110,0.55)', marginTop: verticalScale(2) },
  contactTitleSub: { fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(10, 0.3), color: 'rgba(200,169,110,0.55)', textAlign: 'center', marginTop: verticalScale(-10), marginBottom: verticalScale(10) },
  contactOptionChevron: { color: '#C8A96E', fontSize: moderateScale(16, 0.3) },
  contactCancel: { paddingVertical: moderateScale(14), alignItems: 'center' },
  contactCancelText: { fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), color: '#888', letterSpacing: 1 },
  contactInput: { margin: scale(16), marginBottom: 0, padding: moderateScale(12), minHeight: verticalScale(120), backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: moderateScale(10), borderWidth: 1, borderColor: 'rgba(200,169,110,0.3)', color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), textAlignVertical: 'top' },
  contactDrinkFields: { marginHorizontal: scale(16), marginTop: verticalScale(12), gap: moderateScale(8) },
  contactFieldRow: { flexDirection: 'row', gap: moderateScale(8) },
  contactFieldInput: { padding: moderateScale(12), backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: moderateScale(10), borderWidth: 1, borderColor: 'rgba(200,169,110,0.3)', color: '#F5ECD7', fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3) },
  contactFieldHalf: { flex: 1 },
  contactAttachRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: scale(16), marginTop: verticalScale(8), marginBottom: verticalScale(4) },
  contactAttachBtn: { flexDirection: 'row', alignItems: 'center', gap: moderateScale(5), paddingVertical: moderateScale(5), paddingHorizontal: moderateScale(10), borderRadius: moderateScale(8), borderWidth: 1, borderColor: 'rgba(200,169,110,0.3)', backgroundColor: 'rgba(255,255,255,0.04)' },
  contactAttachIcon: { fontSize: moderateScale(13, 0.3) },
  contactAttachLabel: { fontFamily: 'Cinzel', fontSize: Platform.OS === 'android' ? moderateScale(9, 0.3) : moderateScale(10, 0.3), color: 'rgba(200,169,110,0.7)', maxWidth: scale(110) },
  contactAttachPreview: { flexDirection: 'row', alignItems: 'center', marginHorizontal: scale(16), marginBottom: verticalScale(4), gap: moderateScale(8) },
  contactAttachThumb: { width: scale(52), height: scale(52), borderRadius: moderateScale(8), borderWidth: 1, borderColor: 'rgba(200,169,110,0.3)' },
  contactAttachRemoveBtn: { padding: moderateScale(4) },
  contactAttachRemove: { color: '#888', fontSize: moderateScale(14, 0.3) },
  contactCharCount: { flex: 1, textAlign: 'right', fontSize: moderateScale(10, 0.3), color: 'rgba(245,236,215,0.35)', fontFamily: 'Cinzel' },
  contactActions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: scale(16), paddingTop: verticalScale(8), paddingBottom: verticalScale(16) },
  contactBackBtn: { paddingVertical: moderateScale(10) },
  contactSendBtn: { backgroundColor: '#C8860A', borderRadius: moderateScale(10), paddingHorizontal: scale(24), paddingVertical: moderateScale(10) },
  contactSendText: { fontFamily: 'Cinzel-Bold', fontSize: Platform.OS === 'android' ? moderateScale(11, 0.3) : moderateScale(13, 0.3), color: '#0D0A05', letterSpacing: 0.5 },
});
