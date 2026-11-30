import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';
import { CategoryIcon } from '../../components/category-icon';

export function CategoryCard({
  name,
  icon,
  color,
  subtitle,
  trailing,
  disabled,
  onPress,
}: {
  name: string;
  icon?: string | null;
  color?: string | null;
  subtitle: string;
  trailing: ReactNode;
  disabled?: boolean;
  onPress: () => void;
}) {
  const tint = color ?? '#F43F5E';

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.main}>
        {icon === undefined ? null : (
          <View style={[styles.icon, { backgroundColor: `${tint}18` }]}>
            <CategoryIcon
              icon={icon}
              color={tint}
              fallback={
                <HugeiconsIcon icon={Add01Icon} size={16} color={tint} />
              }
            />
          </View>
        )}
        <View style={styles.copy}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </Text>
        </View>
      </View>
      {trailing}
    </Pressable>
  );
}

export const categoryCardStyles = StyleSheet.create({
  colorSwatch: {
    borderColor: '#E5E7EB',
    borderRadius: 8,
    borderWidth: 1,
    height: 16,
    width: 16,
  },
});

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    padding: 16,
  },
  main: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  icon: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  copy: { flex: 1, minWidth: 0 },
  name: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  subtitle: { color: colors.muted, fontSize: 12, marginTop: 2 },
});
