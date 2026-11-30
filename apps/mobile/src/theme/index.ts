import type { TextStyle } from 'react-native';

// Mirrors apps/webapp/src/index.css and the slate palette its screens use.
export const colors = {
  primary: '#DE034D',
  primaryForeground: '#FFFFFF',
  primarySoft: '#FFF0F4',
  background: '#FAFAFA',
  card: '#FFFFFF',
  foreground: '#0F172A',
  heading: '#132238',
  text: '#334155',
  muted: '#64748B',
  subtle: '#94A3B8',
  border: '#E2E8F0',
  input: '#E5E5E5',
  surface: '#F8FAFC',
  secondary: '#F4F4F5',
  success: '#0F9F6E',
  destructive: '#E7000B',
  dark: '#111111',
} as const;

export const radii = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  '2xl': 18,
  '3xl': 22,
  full: 999,
} as const;

export const fonts = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
} as const;

export const fontFiles = [
  'Poppins_400Regular',
  'Poppins_500Medium',
  'Poppins_600SemiBold',
  'Poppins_700Bold',
] as const;

export function fontFamilyFor(weight: TextStyle['fontWeight']) {
  switch (String(weight ?? '400')) {
    case '500':
    case 'medium':
      return fonts.medium;
    case '600':
    case 'semibold':
      return fonts.semibold;
    case '700':
    case '800':
    case '900':
    case 'bold':
    case 'heavy':
    case 'black':
      return fonts.bold;
    default:
      return fonts.regular;
  }
}

export const shadows = {
  card: {
    elevation: 2,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  floating: {
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
  },
} as const;
