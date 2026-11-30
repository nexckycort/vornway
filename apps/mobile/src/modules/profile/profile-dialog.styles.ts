import { StyleSheet } from 'react-native';
import { colors } from '@/theme';

export const dialogStyles = StyleSheet.create({
  content: { borderRadius: 28, maxHeight: '85%', padding: 16 },
  body: { gap: 16 },
  header: { gap: 6, marginBottom: 0 },
  title: { color: colors.foreground, fontSize: 16, fontWeight: '500' },
  description: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  actions: { flexDirection: 'row', gap: 12 },
  stack: { gap: 8 },
  action: { flex: 1, minHeight: 48 },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
});
