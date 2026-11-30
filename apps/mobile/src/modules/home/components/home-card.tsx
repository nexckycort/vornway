import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export function HomeSection({
  title,
  children,
  onViewAll,
  spacing = 'default',
}: {
  title: string;
  children: ReactNode;
  onViewAll?: () => void;
  spacing?: 'default' | 'compact';
}) {
  const { t } = useI18n();
  return (
    <View
      style={[styles.section, spacing === 'compact' && styles.sectionCompact]}
    >
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {onViewAll ? (
          <Pressable accessibilityRole="link" hitSlop={8} onPress={onViewAll}>
            {({ pressed }) => (
              <Text style={[styles.viewAll, pressed && styles.pressed]}>
                {t('common.viewAll')}
              </Text>
            )}
          </Pressable>
        ) : null}
      </View>
      {children}
    </View>
  );
}

export function ActionCard({
  title,
  icon,
  variant = 'default',
  onPress,
}: {
  title: string;
  icon: IconSvgElement;
  variant?: 'default' | 'primary';
  onPress: () => void;
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.action,
        isPrimary ? styles.actionPrimary : styles.actionDefault,
        pressed && styles.actionPressed,
      ]}
    >
      <View
        style={[
          styles.actionIcon,
          isPrimary ? styles.actionIconPrimary : styles.actionIconDefault,
        ]}
      >
        <HugeiconsIcon icon={icon} size={20} color={colors.primary} />
      </View>
      <Text
        style={[
          styles.actionText,
          isPrimary ? styles.actionTextPrimary : styles.actionTextDefault,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export const homeCardStyles = StyleSheet.create({
  card: {
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    backgroundColor: colors.card,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  pressed: { transform: [{ translateY: 1 }] },
});

const styles = StyleSheet.create({
  section: { gap: 20, marginTop: 32 },
  sectionCompact: { marginTop: 28 },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.foreground,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
  },
  viewAll: { color: colors.primary, fontSize: 14, fontWeight: '500' },
  pressed: { opacity: 0.8 },
  action: {
    alignItems: 'flex-start',
    borderRadius: 24,
    flex: 1,
    justifyContent: 'space-between',
    minHeight: 118,
    padding: 16,
  },
  actionDefault: {
    boxShadow: '0 10px 20px rgba(0, 0, 0, 0.04)',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
  },
  actionPrimary: {
    boxShadow: '0 8px 10px rgba(222, 3, 77, 0.12)',
    backgroundColor: colors.primary,
  },
  actionPressed: { transform: [{ translateY: 1 }] },
  actionIcon: {
    alignItems: 'center',
    borderRadius: radii['2xl'],
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  actionIconDefault: { backgroundColor: '#FFF0F2' },
  actionIconPrimary: { backgroundColor: colors.card },
  actionText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    maxWidth: 120,
  },
  actionTextDefault: { color: colors.foreground },
  actionTextPrimary: { color: colors.primaryForeground },
});
