import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { debtPalette } from './styles';

export function DebtPage({ children }: PropsWithChildren) {
  return <SafeAreaView style={styles.page}>{children}</SafeAreaView>;
}

export const debtHeaderStyles = StyleSheet.create({
  detail: {
    borderBottomColor: debtPalette.hairline,
    borderBottomWidth: 1,
  },
});

export function Field({
  label,
  children,
}: PropsWithChildren<{ label: string }>) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: debtPalette.page, flex: 1 },
  field: { gap: 6 },
  fieldLabel: {
    color: 'rgba(0, 0, 0, 0.65)',
    fontSize: 14,
    fontWeight: '500',
  },
});
