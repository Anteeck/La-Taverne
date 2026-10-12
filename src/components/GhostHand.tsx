import React from 'react';
import Svg, { Path, Line } from 'react-native-svg';

type Props = {
  /** Largeur en px — la hauteur suit le ratio du tracé (48×64) */
  size: number;
};

/**
 * Silhouette de main translucide (parchemin/or), index tendu — utilisée par les indices de
 * geste du didacticiel (glisser pour revenir avec SwipeBackHint, maintenir pour supprimer
 * avec SwipeHoldHint...). Extrait de SwipeBackHint le 25/09/2026 pour éviter de dupliquer ce
 * tracé SVG à chaque nouveau geste.
 */
export default function GhostHand({ size }: Props) {
  const height = size * (64 / 48);
  return (
    <Svg width={size} height={height} viewBox="0 0 48 64">
      <Path
        d="M19 8 C19 3 27 3 27 8 V23 Q27 21 30.5 21 Q34 21 34 25 Q34 24 37.5 24 Q41 24 41 28 Q41 28 44 28 Q47 28 47 32 V44 C47 54 42 60 36 60 H27 C21 60 17 56 14 50 L7 38 C5 34 10 32 12 35 L19 43 Z"
        fill="rgba(237,217,163,0.55)" stroke="#EDD9A3" strokeWidth={1.8} strokeLinejoin="round"
      />
      <Line x1={34} y1={26} x2={34} y2={36} stroke="rgba(154,112,64,0.7)" strokeWidth={1.2} strokeLinecap="round" />
      <Line x1={41} y1={30} x2={41} y2={38} stroke="rgba(154,112,64,0.7)" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}
