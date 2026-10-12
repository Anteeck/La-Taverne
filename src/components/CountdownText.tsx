import React, { useEffect, useRef, useState } from 'react';
import { Animated, TextStyle } from 'react-native';
import { Text } from './Text';
import { useLang } from '../contexts/LanguageContext';

// daySuffix : 'j' (jours) n'a de sens qu'en français — seul fr/en est actif (cf.
// src/config/languages.ts), donc 'd' pour tout le reste. Chaînes en dur trouvées par
// l'audit traductions du 10/09/2026 (computeWeekly/computeMonthly n'avaient jamais accès à
// la langue, appelées en dehors du rendu React via useState(() => ...)).
function daySuffix(lang: string): string {
  return lang === 'fr' ? 'j' : 'd';
}

function computeWeekly(lang: string): string {
  const now = new Date();
  // Cible : lundi 07:00 HEURE LOCALE — currentWeekNum() (src/lib/questRewards.ts), qui pilote
  // le vrai tirage des boissons de la semaine et le reset du bonus hebdo, raisonne entièrement
  // en heure locale (getDay/getDate/setHours), pas en UTC. La version UTC précédente d'ici
  // pouvait afficher un décompte décalé de 1 à 2h (selon heure d'été/hiver) par rapport au
  // vrai instant de bascule.
  const day = now.getDay();
  const daysUntilMonday = day === 1
    ? (now.getHours() < 7 ? 0 : 7)
    : day === 0 ? 1 : 8 - day;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilMonday, 7, 0, 0, 0);
  const diff = next.getTime() - now.getTime();
  const d = Math.floor(diff / (24 * 60 * 60 * 1000));
  const h = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  const s = Math.floor((diff % (60 * 1000)) / 1000);
  return d > 0
    ? `${d}${daySuffix(lang)} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function computeMonthly(lang: string): string {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth() + 1, 1, 0, 0, 0, 0);
  const diff = next.getTime() - now.getTime();
  const d = Math.floor(diff / (24 * 60 * 60 * 1000));
  const h = Math.floor((diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
  const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
  const s = Math.floor((diff % (60 * 1000)) / 1000);
  return d > 0
    ? `${d}${daySuffix(lang)} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function WeeklyCountdown({ style }: { style?: TextStyle }) {
  const { lang } = useLang();
  const [text, setText] = useState(() => computeWeekly(lang));
  useEffect(() => {
    setText(computeWeekly(lang));
    const timer = setInterval(() => setText(computeWeekly(lang)), 1000);
    return () => clearInterval(timer);
  }, [lang]);
  return <Text style={style}>{text}</Text>;
}

export function MonthlyCountdown({ style }: { style?: TextStyle }) {
  const { lang } = useLang();
  const [text, setText] = useState(() => computeMonthly(lang));
  useEffect(() => {
    setText(computeMonthly(lang));
    const timer = setInterval(() => setText(computeMonthly(lang)), 1000);
    return () => clearInterval(timer);
  }, [lang]);
  return <Text style={style}>{text}</Text>;
}

const ALCOHOL_WARNINGS: Record<string, string[]> = {
  fr: [
    "L'abus d'alcool est dangereux pour la santé.",
    "Si tu conduis, ne consomme pas d'alcool.",
    "Partage un bon moment, pas les excès.",
  ],
  en: [
    "Excessive drinking is harmful to your health.",
    "Don't drink and drive.",
    "Share good times, not excess.",
  ],
  es: [
    "El abuso del alcohol es perjudicial para la salud.",
    "Si conduces, no consumas alcohol.",
    "Comparte un buen momento, no los excesos.",
  ],
  de: [
    "Übermäßiger Alkoholkonsum ist gesundheitsschädlich.",
    "Wenn du fährst, trink keinen Alkohol.",
    "Teile gute Momente, nicht die Ausschweifungen.",
  ],
  it: [
    "L'abuso di alcol è dannoso per la salute.",
    "Se guidi, non bere alcolici.",
    "Condividi bei momenti, non gli eccessi.",
  ],
  nl: [
    "Overmatig alcoholgebruik is schadelijk voor de gezondheid.",
    "Als je rijdt, drink dan geen alcohol.",
    "Deel goede momenten, niet de overdaad.",
  ],
  pl: [
    "Nadużywanie alkoholu jest niebezpieczne dla zdrowia.",
    "Jeśli prowadzisz, nie spożywaj alkoholu.",
    "Dziel dobre chwile, nie nadmiary.",
  ],
  sv: [
    "Överdrivet alkoholbruk är farligt för hälsan.",
    "Kör inte bil om du har druckit.",
    "Dela goda stunder, inte överdrifter.",
  ],
  da: [
    "Overdrevent alkoholforbrug er farligt for helbredet.",
    "Kør ikke bil, hvis du har drukket.",
    "Del gode øjeblikke, ikke overdrivelser.",
  ],
  fi: [
    "Alkoholin liiallinen käyttö on vaarallista terveydelle.",
    "Älä aja, jos olet juonut.",
    "Jaa hyviä hetkiä, ei liiallista.",
  ],
  no: [
    "Overdrevent alkoholforbruk er farlig for helsen.",
    "Kjør ikke bil etter å ha drukket.",
    "Del gode øyeblikk, ikke overdrivelser.",
  ],
  cs: [
    "Nadměrné pití alkoholu je nebezpečné pro zdraví.",
    "Pokud řídíte, nepijte alkohol.",
    "Sdílejte dobré chvíle, ne výstřelky.",
  ],
  hu: [
    "A túlzott alkoholfogyasztás veszélyes az egészségre.",
    "Ha vezet, ne fogyasszon alkoholt.",
    "Ossza meg a jó pillanatokat, ne a túlzásokat.",
  ],
  ro: [
    "Consumul excesiv de alcool este periculos pentru sănătate.",
    "Dacă conduceți, nu consumați alcool.",
    "Împărtășiți momente bune, nu excese.",
  ],
  ru: [
    "Злоупотребление алкоголем опасно для здоровья.",
    "Если вы за рулём, не употребляйте алкоголь.",
    "Делитесь хорошими моментами, а не излишествами.",
  ],
};

export function ParchmentText({ style, messages }: { style?: TextStyle; messages?: string[] }) {
  const { lang } = useLang();
  const warnings = messages ?? (ALCOHOL_WARNINGS[lang] ?? ALCOHOL_WARNINGS.fr);
  const [index, setIndex] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    setIndex(0);
  }, [lang]);

  useEffect(() => {
    const timer = setInterval(() => {
      Animated.parallel([
        Animated.timing(translateX, { toValue: -28, duration: 220, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      ]).start(() => {
        setIndex(prev => (prev + 1) % warnings.length);
        translateX.setValue(28);
        Animated.parallel([
          Animated.timing(translateX, { toValue: 0, duration: 220, useNativeDriver: true }),
          Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        ]).start();
      });
    }, 6000);
    return () => clearInterval(timer);
    // Dépendance sur le CONTENU (chaîne jointe), pas la référence du tableau : un appelant qui
    // passe un littéral inline (ex. AddDrinkScreen.tsx, messages={[t('...'), ...]}) recrée un
    // nouveau tableau à chaque re-render (formulaire contrôlé -> re-render à chaque frappe),
    // ce qui détruisait/recréait cet intervalle sans jamais le laisser atteindre 6s — la
    // rotation restait gelée sur le 1er message tant que l'utilisateur tapait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warnings.join(' ')]);

  return <Animated.Text style={[style, { transform: [{ translateX }], opacity }]}>{warnings[index]}</Animated.Text>;
}
