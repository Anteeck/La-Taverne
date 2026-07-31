export interface WorldTheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  card: string;
  text: string;
  textMuted: string;
  gradient: [string, string, string];
}

export const themes: Record<string, WorldTheme> = {
  beer: {
    primary: '#F5A623',
    secondary: '#C8860A',
    accent: '#4A7C59',
    background: '#1C1200',
    card: '#2A1E00',
    text: '#FFF8E7',
    textMuted: '#C4A84E',
    gradient: ['#F5A623', '#C8860A', '#1C1200'],
  },
  whisky: {
    primary: '#C8A96E',
    secondary: '#8B4513',
    accent: '#5C3A1E',
    background: '#0F0802',
    card: '#1E1206',
    text: '#F5ECD7',
    textMuted: '#9B7A4E',
    gradient: ['#8B4513', '#5C3A1E', '#0F0802'],
  },
  rum: {
    primary: '#F4B942',
    secondary: '#E8751A',
    accent: '#1A6B8A',
    background: '#0A1A0A',
    card: '#0F2210',
    text: '#FFF9E6',
    textMuted: '#8AB89A',
    gradient: ['#F4B942', '#E8751A', '#0A1A0A'],
  },
};

export const defaultTheme: WorldTheme = {
  primary: '#C8A96E',
  secondary: '#4A3510',
  accent: '#8B6914',
  background: '#0D0A05',
  card: '#1A1408',
  text: '#F5ECD7',
  textMuted: '#7A6A4E',
  gradient: ['#4A3510', '#2A1E08', '#0D0A05'],
};
