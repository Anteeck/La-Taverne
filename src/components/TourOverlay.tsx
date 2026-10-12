import React, { useEffect, useState } from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, Dimensions, Platform, StatusBar } from 'react-native';
import { Text } from './Text';
import Svg, { Path } from 'react-native-svg';
import { moderateScale, verticalScale } from '../lib/responsive';
import SwipeBackHint from './SwipeBackHint';
import SwipeHoldHint from './SwipeHoldHint';

function roundedRectHole(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  return `M ${x + rr} ${y} H ${x + w - rr} Q ${x + w} ${y} ${x + w} ${y + rr} V ${y + h - rr} Q ${x + w} ${y + h} ${x + w - rr} ${y + h} H ${x + rr} Q ${x} ${y + h} ${x} ${y + h - rr} V ${y + rr} Q ${x} ${y} ${x + rr} ${y} Z`;
}

export type TourChoice = {
  ref: React.RefObject<any>;
  onPress: () => void;
  /** Sans lui, cette zone cliquable superposée (ex. choix d'un monde) est totalement muette
   * pour un lecteur d'écran — annoncée comme "bouton" sans aucune information sur son effet.
   * Audit accessibilité du 07/09/2026. */
  accessibilityLabel?: string;
};

export type TourStep = {
  key: string;
  ref: React.RefObject<any>;
  text: string;
  /** Remplace les boutons Suivant/Passer par un contenu personnalisé (ex: choix du monde) */
  footer?: React.ReactNode;
  /** Zones cliquables additionnelles superposées aux boutons réels (ex: choix d'un monde) */
  choices?: TourChoice[];
  /** Force la position de la bulle : 'top' = haut écran, 'bottom' = bas écran, 'auto' = par défaut */
  tooltipPlacement?: 'top' | 'bottom' | 'center' | 'auto';
  hideSpotlight?: boolean;
  tooltipY?: number;
  /** Décale la zone illuminée vers le bas (positif) ou le haut (négatif) */
  spotlightOffsetY?: number;
  /** Décale la zone illuminée vers la droite (positif) ou la gauche (négatif) */
  spotlightOffsetX?: number;
  /** Réduit (négatif) ou agrandit (positif) la hauteur de la zone illuminée */
  spotlightHeightAdjust?: number;
  /** Réduit (négatif) ou agrandit (positif) la largeur de la zone illuminée */
  spotlightWidthAdjust?: number;
  /** Désactive le clamping du bas (permet au rectangle de dépasser le bas de l'écran) */
  noClampBottom?: boolean;
  /** Décale les zones de choix vers le bas (positif) ou le haut (négatif) */
  choicesOffsetY?: number;
  /** Taille de police du texte de la bulle */
  textSize?: number;
  /** Contenu riche (JSX) à la place de text */
  richText?: React.ReactNode;
  /** Border radius du contour du spotlight (défaut 12) */
  spotlightBorderRadius?: number;
  /** Padding autour du spotlight (défaut 8) */
  spotlightPad?: number;
  /** Affiche l'animation d'un doigt glissant du bord gauche vers la droite (geste "retour") */
  swipeBackHint?: boolean;
  /** Affiche l'animation d'un doigt qui appuie et maintient une carte-exemple (geste "supprimer") */
  holdDeleteHint?: boolean;
};

type Rect = { x: number; y: number; width: number; height: number };

type Props = {
  steps: TourStep[];
  visible: boolean;
  onFinish: () => void;
  onSkip?: () => void;
  nextLabel: string;
  skipLabel?: string;
  finishLabel: string;
  /** Gabarit pour l'annonce lecteur d'écran de la progression, avec {current}/{total} comme
   * emplacements (ex. "Étape {current} sur {total}") — repli en français si omis, cohérent
   * avec le comportement de repli de t() partout ailleurs dans l'app. */
  stepOfTemplate?: string;
  onStepChange?: (step: TourStep | undefined) => void;
  startIndex?: number;
};

// La Modal étant devenue statusBarTranslucent, son origine remonte de la hauteur
// de la barre de statut sur Android — measureInWindow ne le sait pas, on compense ici.
const statusBarOffset = Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0;

function clampRect(rect: Rect, pad: number, screenW: number, screenH: number) {
  const left = Math.max(0, rect.x - pad);
  const top = Math.max(0, rect.y - pad);
  const right = Math.min(screenW, rect.x + rect.width + pad);
  const bottom = Math.min(screenH, rect.y + rect.height + pad);
  return { left, top, width: right - left, height: bottom - top };
}

export default function TourOverlay({ steps, visible, onFinish, onSkip, nextLabel, skipLabel, finishLabel, stepOfTemplate, onStepChange, startIndex }: Props) {
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);
  const [rectIndex, setRectIndex] = useState(-1);
  const [choiceRects, setChoiceRects] = useState<(Rect | null)[]>([]);

  // startIndex dans les dépendances : sans lui, un appelant qui rouvre le tour en réutilisant
  // la même valeur de `visible` (déjà true, ex. WorldSelectionScreen qui enchaîne plusieurs
  // openTourLater() sur le même écran sans jamais repasser par false) ne redéclenchait jamais
  // ce useEffect — le tour restait bloqué sur l'étape précédente au lieu de sauter à celle
  // demandée (ex. "choix du monde bonus" après achat "Extra"). Signalé le 11/09/2026.
  useEffect(() => {
    if (!visible) setIndex(0);
    else if (startIndex !== undefined) setIndex(startIndex);
  }, [visible, startIndex]);

  useEffect(() => {
    onStepChange?.(visible ? steps[index] : undefined);
  }, [visible, index, steps, onStepChange]);

  useEffect(() => {
    if (!visible) return;
    const step = steps[index];
    setRect(null);
    if (!step?.ref.current) return;
    const handle = setTimeout(() => {
      step.ref.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
        setRect({ x, y: y + statusBarOffset, width, height });
        setRectIndex(index);
      });
    }, 80);
    return () => clearTimeout(handle);
  }, [visible, index, steps]);

  useEffect(() => {
    if (!visible) return;
    const step = steps[index];
    setChoiceRects([]);
    if (!step?.choices?.length) return;
    const handle = setTimeout(() => {
      step.choices!.forEach((choice, i) => {
        choice.ref.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
          setChoiceRects((prev) => {
            const next = [...prev];
            next[i] = { x, y: y + statusBarOffset, width, height };
            return next;
          });
        });
      });
    }, 50);
    return () => clearTimeout(handle);
  }, [visible, index, steps]);

  if (!visible || steps.length === 0) return null;

  const step = steps[index];
  // Filet de sécurité : si `steps` change de taille (un step conditionnel retiré) pendant que
  // `index` (state interne) pointe encore au-delà de la nouvelle longueur, step serait undefined
  // et tout accès ci-dessous (step.spotlightOffsetY, etc.) plante l'app — audit crash 07/09/2026.
  if (!step) return null;
  const isLast = index === steps.length - 1;
  const { width: screenW, height: screenH } = Dimensions.get('window');
  const pad = 8;

  const offsetY = step.spotlightOffsetY ?? 0;
  const offsetX = step.spotlightOffsetX ?? 0;
  const heightAdjust = step.spotlightHeightAdjust ?? 0;
  const widthAdjust = step.spotlightWidthAdjust ?? 0;
  const effectiveScreenH = step.noClampBottom ? screenH * 2 : screenH;
  const spotPad = step.spotlightPad ?? pad;
  const highlight = rect ? clampRect({ ...rect, x: rect.x + offsetX, y: rect.y + offsetY, width: rect.width + widthAdjust, height: rect.height + heightAdjust }, spotPad, screenW, effectiveScreenH) : null;

  const choiceBounds = step.choices?.length
    ? choiceRects.reduce<Rect | null>((acc, r) => {
        if (!r) return acc;
        if (!acc) return r;
        const x = Math.min(acc.x, r.x);
        const y = Math.min(acc.y, r.y);
        const right = Math.max(acc.x + acc.width, r.x + r.width);
        const bottom = Math.max(acc.y + acc.height, r.y + r.height);
        return { x, y, width: right - x, height: bottom - y };
      }, null)
    : null;

  const choiceOffYGlobal = step.choicesOffsetY ?? 0;
  const shiftedChoiceBounds = choiceBounds ? { ...choiceBounds, y: choiceBounds.y + choiceOffYGlobal } : null;
  const rawCutout = shiftedChoiceBounds ? clampRect(shiftedChoiceBounds, 0, screenW, screenH) : highlight;
  const cutout = (step.hideSpotlight && !step.choices?.length) || rectIndex !== index ? null : rawCutout;

  const tooltipTop = step.tooltipY !== undefined
    ? step.tooltipY
    : step.tooltipPlacement === 'top'
    ? 55
    : step.tooltipPlacement === 'center'
    ? screenH / 2 - 170
    : step.tooltipPlacement === 'bottom'
    ? screenH - 530
    : highlight
      ? (highlight.top + highlight.height + 16 < screenH - 160 ? highlight.top + highlight.height + 16 : Math.max(40, highlight.top - 140))
      : screenH / 2 - 60;

  return (
    // Même logique que le bouton "Passer" (ligne ~216) : sur Android, le retour matériel
    // doit passer par onSkip quand il existe (ex. WorldSelectionScreen y redirige de force
    // vers l'étape "choix du monde" si nécessaire) plutôt que de marquer le tour vu directement.
    <Modal visible transparent animationType="fade" onRequestClose={onSkip ?? onFinish} statusBarTranslucent>
      <View style={StyleSheet.absoluteFill}>
        <Svg width={screenW + 100} height={screenH + 100} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Path
            fillRule="evenodd"
            fill="rgba(5,2,0,0.82)"
            d={cutout
              ? `M 0 0 H ${screenW + 100} V ${screenH + 100} H 0 Z ${roundedRectHole(cutout.left, cutout.top, cutout.width, cutout.height, 12)}`
              : `M 0 0 H ${screenW + 100} V ${screenH + 100} H 0 Z`
            }
          />
        </Svg>
        {cutout && !step.choices?.length && !step.hideSpotlight && (
          <View style={[styles.spotlight, cutout]} pointerEvents="none" />
        )}

        {step.choices?.map((choice, i) => {
          const cRect = choiceRects[i];
          if (!cRect) return null;
          const choiceOffY = step.choicesOffsetY ?? 0;
          const clamped = clampRect({ ...cRect, y: cRect.y + choiceOffY }, 0, screenW, screenH);
          return (
            <React.Fragment key={i}>
              <View style={[styles.choiceSpotlight, clamped]} pointerEvents="none" />
              <TouchableOpacity
                style={[styles.choiceTouch, clamped]}
                activeOpacity={0.7}
                onPress={choice.onPress}
                accessibilityRole="button"
                accessibilityLabel={choice.accessibilityLabel}
              />
            </React.Fragment>
          );
        })}

        {!!step.swipeBackHint && (
          <SwipeBackHint
            key={step.key}
            // Du côté opposé à la bulle pour ne jamais la recouvrir
            top={tooltipTop > screenH / 2 ? screenH * 0.25 : screenH * 0.58}
          />
        )}
        {!!step.holdDeleteHint && (
          <SwipeHoldHint
            key={step.key}
            top={tooltipTop > screenH / 2 ? screenH * 0.22 : screenH * 0.56}
          />
        )}

        <View style={[styles.tooltip, { top: tooltipTop }]}>
          {/* Décoration haut */}
          <View style={styles.tooltipHeader}>
            <View style={styles.headerLine} />
            <Text style={styles.headerIcon}>🍺</Text>
            <View style={styles.headerLine} />
          </View>

          <Text style={[styles.tooltipText, step.textSize ? { fontSize: step.textSize, lineHeight: step.textSize * 1.6 } : undefined]}>{step.richText ?? step.text}</Text>

          <View style={styles.tooltipFooter}>
            <View
              style={styles.dots}
              accessibilityLabel={(stepOfTemplate ?? 'Étape {current} sur {total}')
                .replace('{current}', String(index + 1)).replace('{total}', String(steps.length))}
            >
              {steps.map((_, i) => (
                <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
              ))}
            </View>
            {!step.footer && !step.choices && (
              <View style={styles.actions}>
                {!isLast && !!skipLabel && (
                  <TouchableOpacity onPress={onSkip ?? onFinish} accessibilityRole="button" accessibilityLabel={skipLabel}>
                    <Text style={styles.skipText} allowFontScaling={false}>{skipLabel}</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.nextBtn}
                  onPress={() => (isLast ? onFinish() : setIndex(index + 1))}
                  accessibilityRole="button"
                  accessibilityLabel={isLast ? finishLabel : nextLabel}
                >
                  <Text style={styles.nextText} allowFontScaling={false}>{isLast ? finishLabel : nextLabel}</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
          {step.footer}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  dim: { position: 'absolute', backgroundColor: 'rgba(5,2,0,0.82)' },
  spotlight: { position: 'absolute', borderWidth: 2, borderColor: '#C8A96E', borderRadius: 12 },
  choiceSpotlight: { position: 'absolute', borderWidth: 2, borderColor: '#C8A96E', borderRadius: 12 },
  choiceTouch: { position: 'absolute' },

  tooltip: {
    position: 'absolute',
    left: Platform.OS === 'android' ? 32 : 20,
    right: Platform.OS === 'android' ? 32 : 20,
    backgroundColor: '#1A0E04',
    borderRadius: 16,
    borderWidth: 1.5, borderColor: '#C8A96E55',
    padding: Platform.OS === 'android' ? 12 : 18,
    shadowColor: '#C8A96E', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 12,
    elevation: 10,
  },

  tooltipHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  headerLine: { flex: 1, height: 1, backgroundColor: '#C8A96E44' },
  headerIcon: { fontSize: moderateScale(18, 0.3) },

  tooltipText: {
    color: '#F5ECD7', fontSize: moderateScale(14, 0.3), lineHeight: Platform.OS === 'android' ? verticalScale(18) : verticalScale(22),
    marginBottom: 16, fontFamily: 'Cinzel', textAlign: 'center',
  },

  tooltipFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  dots: { flexDirection: 'row', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#3A2A10' },
  dotActive: { backgroundColor: '#C8A96E', width: 18 },

  actions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  skipText: { color: '#7A6A4E', fontSize: moderateScale(12, 0.3), fontFamily: 'Cinzel' },
  nextBtn: {
    backgroundColor: '#C8A96E', borderRadius: 10,
    paddingVertical: 9, paddingHorizontal: 20,
    borderWidth: 1, borderColor: '#8B6914',
  },
  nextText: { color: '#0D0A05', fontFamily: 'Cinzel-Bold', fontSize: moderateScale(13, 0.3), letterSpacing: 1 },
});
