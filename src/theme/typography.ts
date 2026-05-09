import { TextStyle } from 'react-native';

export const typography = {
  display: { fontSize: 32, fontWeight: '800', letterSpacing: 0.5 } as TextStyle,
  title: { fontSize: 24, fontWeight: '700' } as TextStyle,
  heading: { fontSize: 20, fontWeight: '700' } as TextStyle,
  body: { fontSize: 16, fontWeight: '400', lineHeight: 24 } as TextStyle,
  bodyStrong: { fontSize: 16, fontWeight: '600' } as TextStyle,
  caption: { fontSize: 13, fontWeight: '500', letterSpacing: 0.3 } as TextStyle,
  label: { fontSize: 12, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' } as TextStyle,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
};
