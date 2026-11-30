import { StyleSheet, View, type ViewProps } from 'react-native';
import { colors } from '@/theme';

export function ReportCard({ style, ...props }: ViewProps) {
  return <View style={[styles.card, style]} {...props} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
    padding: 16,
  },
});
