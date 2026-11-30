import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';

export function SettingsRow({
  icon,
  title,
  subtitle,
  trailing,
  disabled,
  onPress,
}: {
  icon: IconSvgElement;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  disabled?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={disabled || !onPress}
      onPress={onPress}
      style={styles.row}
    >
      <View style={styles.icon}>
        <HugeiconsIcon icon={icon} size={20} color={colors.heading} />
      </View>
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        {subtitle ? (
          <Text numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {trailing}
    </Pressable>
  );
}

export const settingsStyles = StyleSheet.create({
  sectionLabel: {
    color: colors.muted,
    fontSize: 14,
    paddingBottom: 4,
    paddingHorizontal: 12,
  },
  trailingText: { color: colors.subtle, fontSize: 12 },
});

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  icon: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  copy: { flex: 1, minWidth: 0 },
  title: { color: colors.heading, fontSize: 14 },
  subtitle: { color: colors.subtle, fontSize: 12 },
});
