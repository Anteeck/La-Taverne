import React, { useEffect, useRef } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Path, Rect, Circle, G } from 'react-native-svg';

const AnimatedG = Animated.createAnimatedComponent(G);

type Props = {
  /** Largeur en px du cadre global — tout le reste est proportionnel */
  size: number;
};

const PHONE_COLOR = '#C8A96E';
const BOTTLE_COLOR = '#D98E2A';
const BOTTLE_STROKE = '#A8631A';
const HAND_FILL = 'rgba(237,217,163,0.55)';
const HAND_STROKE = '#EDD9A3';

// viewBox commun à toute instance de la bouteille — réutilisé tel quel pour le zoom à l'écran,
// pour que ce soit visiblement LA MÊME bouteille zoomée, pas une 2e icône différente.
const BOTTLE_VB_W = 70;
const BOTTLE_VB_H = 150;
// Centre vertical de l'étiquette dans ce viewBox (pour calculer où zoomer).
const LABEL_CENTER_Y = 101;
const BOTTLE_RATIO = BOTTLE_VB_H / BOTTLE_VB_W; // ≈ 2.143

// Téléphone : écran dimensionné pour avoir EXACTEMENT le même ratio que la bouteille, pour
// qu'elle y tienne pile (pas de recadrage ni de marges vides). Repéré le 05/10/2026.
const PHONE_VB_W = 56;
const SCREEN_X = 7;
const SCREEN_Y = 14;
const SCREEN_W = 42;
const SCREEN_H = SCREEN_W * BOTTLE_RATIO; // ≈ 90
const PHONE_BODY_H = SCREEN_Y + SCREEN_H + 12; // marge basse symétrique
const PHONE_VB_H = PHONE_BODY_H + 32; // place sous le téléphone pour la main

function BottleArt() {
  return (
    <>
      {/* Capsule */}
      <Rect x={28} y={3} width={14} height={10} rx={1.5} fill={BOTTLE_STROKE} />
      {/* Long col + épaules + corps cylindrique, fond légèrement arrondi */}
      <Path
        d="M31 13 H39 V37
           Q39 41 45 47 Q50 52 50 62
           V126 Q50 139 37 139 H33
           Q20 139 20 126
           V62 Q20 52 25 47 Q31 41 31 37 Z"
        fill={BOTTLE_COLOR} stroke={BOTTLE_STROKE} strokeWidth={1.5} strokeLinejoin="round" opacity={0.92}
      />
      {/* Reflet verre */}
      <Path d="M25 64 Q23 95 25 124" stroke="rgba(255,255,255,0.35)" strokeWidth={1.8} strokeLinecap="round" fill="none" />
      {/* Étiquette */}
      <Rect x={23} y={84} width={24} height={34} rx={2} fill="rgba(255,255,255,0.24)" stroke={BOTTLE_STROKE} strokeWidth={1.2} />
    </>
  );
}

/**
 * Illustration animée pour le conseil "1er scan par étiquette" (AddDrinkScreen) : une grande
 * bouteille fixe, centrée ; un téléphone tenu par une main (même tracé que GhostHand) part de
 * la gauche et voyage jusqu'à arriver CENTRÉ sur la bouteille (même axe que la bouteille, pas
 * décalé). L'écran du téléphone est dimensionné pour que la bouteille y tienne pile, sans
 * recadrage ; il reste vide pendant le trajet, puis affiche — une fois arrivé — un zoom sur
 * CETTE MÊME bouteille (même tracé/couleurs réutilisés), centré sur l'étiquette. Boucle
 * stoppée au démontage, comme les autres indices animés (SwipeBackHint/SwipeHoldHint).
 * Demandé le 05/10/2026, ajusté 2x le 05/10/2026 (trajet, écran vide, bouteille centrée+
 * réutilisée, puis téléphone centré + agrandi pour que la bouteille tienne pile dans l'écran).
 */
export default function PhotoFramingHint({ size }: Props) {
  const BOTTLE_W = size * 0.62;
  const BOTTLE_H = BOTTLE_W * BOTTLE_RATIO;
  const PHONE_W = size * 0.72;
  const PHONE_H = PHONE_W * (PHONE_VB_H / PHONE_VB_W);
  // Cadre dimensionné sur la taille réelle des éléments (le téléphone est le plus grand, avec
  // de la marge) — ni plus large ni plus haut que nécessaire, sinon le téléphone débordait du
  // cadre. Repéré le 05/10/2026.
  const W = Math.max(BOTTLE_W, PHONE_W) * 1.25;
  // Plus de marge verticale que la seule hauteur du téléphone : il est volontairement
  // positionné plus bas que le centre (voir phoneTop), pas juste centré. Demandé le 05/10/2026.
  const H = PHONE_H * 1.3;

  const bottleLeft = (W - BOTTLE_W) / 2;
  const bottleTop = (H - BOTTLE_H) / 2;
  // Position d'arrivée du téléphone : centrée sur le même axe que la bouteille (recouvre
  // la bouteille, comme si on la photographiait bien en face), mais plus bas que le centre
  // (70% de la marge verticale au-dessus, 30% en dessous) pour un angle de prise de vue plus
  // naturel.
  const arrivalLeft = (W - PHONE_W) / 2;
  const phoneTop = (H - PHONE_H) * 0.7;

  const travelX = useRef(new Animated.Value(0)).current;
  const groupOpacity = useRef(new Animated.Value(0)).current;
  const screenOpacity = useRef(new Animated.Value(0)).current;
  const zoomScale = useRef(new Animated.Value(1)).current;
  const zoomProgress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        // Le téléphone+main voyagent vers la bouteille — écran encore vide
        Animated.parallel([
          Animated.timing(groupOpacity, { toValue: 1, duration: 250, useNativeDriver: true }),
          Animated.timing(travelX, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        ]),
        Animated.delay(150),
        // Arrivé : l'écran s'allume avec l'aperçu de la bouteille (vue à travers l'écran)
        Animated.timing(screenOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.delay(150),
        // Zoom sur l'étiquette de CETTE bouteille
        Animated.parallel([
          Animated.timing(zoomScale, { toValue: 2.3, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.timing(zoomProgress, { toValue: 1, duration: 650, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        ]),
        Animated.delay(700),
        // Dézoom puis écran éteint avant le retour
        Animated.parallel([
          Animated.timing(zoomScale, { toValue: 1, duration: 350, useNativeDriver: true }),
          Animated.timing(zoomProgress, { toValue: 0, duration: 350, useNativeDriver: true }),
        ]),
        Animated.timing(screenOpacity, { toValue: 0, duration: 200, useNativeDriver: true }),
        Animated.delay(150),
        Animated.parallel([
          Animated.timing(groupOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
          Animated.timing(travelX, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
        Animated.delay(400),
      ])
    );
    loop.start();
    return () => {
      loop.stop();
      travelX.setValue(0); groupOpacity.setValue(0); screenOpacity.setValue(0);
      zoomScale.setValue(1); zoomProgress.setValue(0);
    };
  }, [travelX, groupOpacity, screenOpacity, zoomScale, zoomProgress]);

  // Départ fixé à une distance du téléphone lui-même (pas de W) : le trajet reste visible et
  // constant même si le cadre est étroit — le téléphone part franchement hors-champ à gauche
  // (rogné par le calque du dialogue) puis arrive centré sur la bouteille.
  const translateX = travelX.interpolate({ inputRange: [0, 1], outputRange: [-(arrivalLeft + PHONE_W * 1.8), 0] });

  // La bouteille de fond s'efface pile quand l'écran du téléphone s'allume (même valeur
  // animée que screenOpacity, juste inversée) — pour que l'attention bascule entièrement sur
  // celle affichée à l'écran, pas les deux superposées. Demandé le 05/10/2026.
  const bottleOpacity = screenOpacity.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  // Même principe pour la main : disparaît dès que l'écran s'allume, donc avant que le zoom
  // ne commence, pour ne pas cacher la démonstration. Demandé le 05/10/2026.
  const handOpacity = screenOpacity.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });

  // Dimensions de l'écran du téléphone, en px.
  const phoneScale = PHONE_W / PHONE_VB_W;
  const screenLeft = SCREEN_X * phoneScale;
  const screenTop = SCREEN_Y * phoneScale;
  const screenW = SCREEN_W * phoneScale;
  const screenH = SCREEN_H * phoneScale;

  // La bouteille rendue À L'ÉCRAN remplit exactement l'écran (même ratio) : aucun recadrage
  // ni marge au repos.
  const screenBottleW = screenW;
  const screenBottleH = screenH;
  // translateY AVANT scale dans le tableau transform ci-dessous : dans cet ordre, le décalage
  // en pixels n'est PAS multiplié par l'échelle (le centre se déplace de translateY pixels,
  // immobile, PUIS le zoom agrandit autour de ce nouveau centre) — contrairement à l'ordre
  // inverse où translateY se retrouve amplifié par scale.
  // ×1.25 : ajustement visuel (retour utilisateur du 05/10/2026) pour que l'étiquette termine
  // bien centrée verticalement à l'écran une fois zoomée, pas légèrement trop basse.
  const labelOffsetFromCenter = screenBottleH * (LABEL_CENTER_Y / BOTTLE_VB_H - 0.5) * 1.25;
  const zoomTranslateY = zoomProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -labelOffsetFromCenter],
  });

  return (
    <View style={{ width: W, height: H }}>
      {/* Bouteille, fixe, centrée — s'efface une fois le téléphone arrivé (bottleOpacity) */}
      <Animated.View style={{ position: 'absolute', left: bottleLeft, top: bottleTop, opacity: bottleOpacity }}>
        <Svg width={BOTTLE_W} height={BOTTLE_H} viewBox={`0 0 ${BOTTLE_VB_W} ${BOTTLE_VB_H}`}>
          <BottleArt />
        </Svg>
      </Animated.View>

      {/* Téléphone + main, voyagent depuis la gauche jusqu'à arriver centrés sur la bouteille */}
      <Animated.View
        style={{
          position: 'absolute', left: arrivalLeft, top: phoneTop,
          opacity: groupOpacity, transform: [{ translateX }],
        }}
      >
        <Svg width={PHONE_W} height={PHONE_H} viewBox={`0 0 ${PHONE_VB_W} ${PHONE_VB_H}`}>
          {/* Main tenant le bas du téléphone (même tracé que GhostHand) — disparaît dès
              l'arrivée (handOpacity), avant que le zoom sur l'étiquette ne commence. */}
          <AnimatedG transform={`translate(2,${PHONE_BODY_H - 34}) scale(1.05) rotate(-6)`} opacity={handOpacity}>
            <Path
              d="M19 8 C19 3 27 3 27 8 V23 Q27 21 30.5 21 Q34 21 34 25 Q34 24 37.5 24 Q41 24 41 28 Q41 28 44 28 Q47 28 47 32 V44 C47 54 42 60 36 60 H27 C21 60 17 56 14 50 L7 38 C5 34 10 32 12 35 L19 43 Z"
              fill={HAND_FILL} stroke={HAND_STROKE} strokeWidth={1.8} strokeLinejoin="round"
            />
          </AnimatedG>
          {/* Téléphone */}
          <Rect x={0} y={0} width={PHONE_VB_W} height={PHONE_BODY_H} rx={10} fill="rgba(200,169,110,0.10)" stroke={PHONE_COLOR} strokeWidth={2.2} />
          <Circle cx={PHONE_VB_W / 2} cy={SCREEN_Y / 2} r={1.8} fill={PHONE_COLOR} />
        </Svg>

        {/* Écran : vide pendant le trajet, puis affiche LA MÊME bouteille (même tracé/couleurs),
            dimensionnée pour tenir pile dedans, puis zoomée sur l'étiquette — pas une icône
            séparée. */}
        <Animated.View
          style={{
            position: 'absolute', left: screenLeft, top: screenTop, width: screenW, height: screenH,
            borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(21,10,2,0.35)',
            borderWidth: 1, borderColor: 'rgba(200,169,110,0.5)', opacity: screenOpacity,
          }}
        >
          <Animated.View
            style={{
              position: 'absolute', left: 0, top: 0, width: screenBottleW, height: screenBottleH,
              transform: [{ translateY: zoomTranslateY }, { scale: zoomScale }],
            }}
          >
            <Svg width={screenBottleW} height={screenBottleH} viewBox={`0 0 ${BOTTLE_VB_W} ${BOTTLE_VB_H}`}>
              <BottleArt />
            </Svg>
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}
