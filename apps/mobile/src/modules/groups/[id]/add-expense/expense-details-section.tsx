import {
  Add01Icon,
  ChevronDownIcon,
  MapPinIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';

type Category = { name: string; icon: string | null; color: string | null };

export function DescriptionField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={t('groups.expense.descriptionPlaceholder')}
      placeholderTextColor={colors.subtle}
      style={styles.description}
    />
  );
}

export function CategoryIcon({
  category,
  size = 40,
}: {
  category: Category | undefined;
  size?: number;
}) {
  const color = category?.color ?? '#F43F5E';
  return (
    <View
      style={[
        styles.categoryIcon,
        {
          backgroundColor: `${color}18`,
          borderRadius: size / 2,
          height: size,
          width: size,
        },
      ]}
    >
      {category?.icon ? (
        <Text style={styles.categoryEmoji}>{category.icon}</Text>
      ) : (
        <HugeiconsIcon icon={Add01Icon} size={16} color={color} />
      )}
    </View>
  );
}

export function PickerCard({
  leading,
  label,
  value,
  onPress,
}: {
  leading: ReactNode;
  label: string;
  value: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      <View style={styles.cardLead}>
        {leading}
        <View style={styles.cardCopy}>
          <Text style={styles.cardLabel}>{label}</Text>
          <Text numberOfLines={1} style={styles.cardValue}>
            {value}
          </Text>
        </View>
      </View>
      <HugeiconsIcon icon={ChevronDownIcon} size={16} color={colors.subtle} />
    </Pressable>
  );
}

export function PlaceIcon() {
  return (
    <View style={[styles.categoryIcon, styles.placeIcon]}>
      <HugeiconsIcon icon={MapPinIcon} size={20} color="#F43F5E" />
    </View>
  );
}

export function TagsField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={[styles.card, styles.tags]}>
      <Text style={styles.cardLabel}>{t('groups.expense.tags')}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t('groups.expense.tagsPlaceholder')}
        placeholderTextColor={colors.subtle}
        style={styles.tagsInput}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  description: {
    borderColor: colors.border,
    borderRadius: radii.xl,
    borderWidth: 1,
    color: '#374151',
    fontFamily: fonts.regular,
    fontSize: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  card: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.xl,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardLead: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  cardCopy: { flex: 1, minWidth: 0 },
  cardLabel: { color: '#6B7280', fontSize: 12 },
  cardValue: { color: '#111827', fontSize: 14, fontWeight: '500' },
  categoryIcon: { alignItems: 'center', justifyContent: 'center' },
  categoryEmoji: { fontSize: 18 },
  placeIcon: {
    backgroundColor: '#FFF1F2',
    borderRadius: radii.full,
    height: 40,
    width: 40,
  },
  tags: { alignItems: 'stretch', flexDirection: 'column', gap: 8 },
  tagsInput: {
    color: '#374151',
    fontFamily: fonts.regular,
    fontSize: 14,
    padding: 0,
  },
});
