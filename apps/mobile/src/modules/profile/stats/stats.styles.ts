import { StyleSheet } from 'react-native';
import { colors } from '@/theme';

export const statsStyles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  content: {
    gap: 16,
    paddingBottom: 152,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  centered: { flexGrow: 1, justifyContent: 'center' },
});
