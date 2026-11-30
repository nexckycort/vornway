import type { PropsWithChildren, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { debtPalette } from './styles';

export function DebtPage({ children }: PropsWithChildren) {
  return <SafeAreaView style={styles.page}>{children}</SafeAreaView>;
}

export function DebtHeader({
  title,
  onBack,
  action,
  variant = 'default',
}: {
  title: string;
  onBack: () => void;
  action?: ReactNode;
  variant?: 'default' | 'detail';
}) {
  const detail = variant === 'detail';
  const { t } = useI18n();
  return (
    <View style={[styles.header, detail && styles.headerDetail]}>
      <Button
        variant="outline"
        size="icon"
        accessibilityLabel={t('common.back')}
        onPress={onBack}
      >
        <Text style={styles.backGlyph}>←</Text>
      </Button>
      <Text
        numberOfLines={1}
        style={[styles.title, detail && styles.titleDetail]}
      >
        {title}
      </Text>
      {action ?? <View style={styles.spacer} />}
    </View>
  );
}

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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerDetail: {
    borderBottomColor: debtPalette.hairline,
    borderBottomWidth: 1,
  },
  backGlyph: { color: debtPalette.ink, fontSize: 16 },
  title: {
    color: debtPalette.ink,
    flexShrink: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 8,
  },
  titleDetail: { fontSize: 16 },
  spacer: { height: 44, width: 44 },
  field: { gap: 6 },
  fieldLabel: {
    color: 'rgba(0, 0, 0, 0.65)',
    fontSize: 14,
    fontWeight: '500',
  },
});
