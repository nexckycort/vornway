import { StyleSheet } from 'react-native';
import { colors, radii } from '@/theme';
import { sectionStyle } from '../profile.styles';

export const feedbackCardStyles = StyleSheet.create({
  card: { ...sectionStyle, borderRadius: 24, gap: 12, padding: 16 },
  empty: {
    backgroundColor: colors.card,
    borderColor: '#CBD5E1',
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 1,
    color: colors.muted,
    fontSize: 14,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  error: {
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  description: { color: colors.text, fontSize: 14, lineHeight: 24 },
  attachments: { gap: 8 },
  attachment: { borderRadius: radii['2xl'], height: 80, width: 80 },
  date: { color: colors.subtle, fontSize: 12 },
});
