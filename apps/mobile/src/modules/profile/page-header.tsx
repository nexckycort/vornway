import { ChevronLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

// Mirrors the web's MobilePageLayout header; shared with the invite screen.
export function PageHeader({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.header}>
      <Button
        accessibilityLabel={t('components.mobilePageLayout.backAria')}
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
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    backgroundColor: colors.card,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  title: {
    color: '#111827',
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 8,
    textAlign: 'center',
  },
  spacer: { height: 44, width: 44 },
});
