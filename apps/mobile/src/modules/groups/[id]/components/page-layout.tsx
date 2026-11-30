import { ChevronLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

export function PageLayout({
  title,
  onBack,
  children,
}: PropsWithChildren<{ title: string; onBack: () => void }>) {
  const { t } = useI18n();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Button
          accessibilityLabel={t('common.back')}
          onPress={onBack}
          size="icon"
          variant="outline"
        >
          <HugeiconsIcon icon={ChevronLeftIcon} size={24} color="#1F2937" />
        </Button>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <View style={styles.spacer} />
      </View>
      {children}
    </SafeAreaView>
  );
}

export const pageStyles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 24, paddingHorizontal: 16 },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
});

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    color: '#111827',
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 8,
  },
  spacer: { height: 44, width: 44 },
});
