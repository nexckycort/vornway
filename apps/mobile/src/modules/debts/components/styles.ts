import { StyleSheet } from 'react-native';
import { colors, radii } from '@/theme';

export const debtPalette = {
  page: '#FAFAF8',
  ink: '#171717',
  hairline: 'rgba(0, 0, 0, 0.05)',
  track: 'rgba(0, 0, 0, 0.08)',
  muted: 'rgba(0, 0, 0, 0.5)',
  faint: 'rgba(0, 0, 0, 0.45)',
  paidSoft: '#ECFDF5',
  paid: '#047857',
  paidStrong: '#065F46',
  overdue: '#B45309',
  danger: '#DC2626',
} as const;

export const debtFormStyles = StyleSheet.create({
  input: {
    backgroundColor: colors.card,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: radii['2xl'],
    color: debtPalette.ink,
    fontSize: 16,
    paddingHorizontal: 12,
  },
  amountInput: { fontSize: 20 },
  textarea: {
    height: 80,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  fields: { gap: 16 },
  submit: { borderRadius: radii['2xl'], minHeight: 48 },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
});
