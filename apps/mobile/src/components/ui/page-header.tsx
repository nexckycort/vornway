import { ChevronLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';

// Mirrors the web's MobilePageLayout header.
export function PageHeader({
  title,
  eyebrow,
  onBack,
  action,
  style,
}: {
  title: string;
  eyebrow?: string;
  onBack: () => void;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { t } = useI18n();

  return (
    <View style={[styles.header, style]}>
      <Button
        accessibilityLabel={t('components.mobilePageLayout.backAria')}
        onPress={onBack}
        size="icon"
        variant="outline"
      >
        <HugeiconsIcon icon={ChevronLeftIcon} size={24} color="#1F2937" />
      </Button>
      <View style={styles.titleBlock}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>
      {action ?? <View style={styles.spacer} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  titleBlock: { alignItems: 'center', flex: 1, minWidth: 0 },
  eyebrow: { color: '#4C4C4C', fontSize: 12, lineHeight: 16 },
  title: { color: '#111827', fontSize: 16, fontWeight: '500' },
  spacer: { height: 44, width: 44 },
});
