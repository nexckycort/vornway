import { StyleSheet } from 'react-native';
import { colors } from '@/theme';

export const inviteStyles = StyleSheet.create({
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
  sectionTitle: { color: colors.foreground, fontSize: 18, fontWeight: '600' },
  sectionCopy: { color: colors.muted, fontSize: 14, lineHeight: 24 },
});
