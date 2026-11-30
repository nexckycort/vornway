import { SearchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import type { GroupFilter } from './group-trips';

const filters: [GroupFilter, MessageKey][] = [
  ['all', 'groups.all'],
  ['theyOweYou', 'groups.theyOweYou'],
  ['youOweThem', 'groups.youOweThem'],
  ['noDebt', 'groups.noDebt'],
];

export function GroupsHeader({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  totalLabel,
  visibleCount,
  onCreate,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filter: GroupFilter;
  onFilterChange: (value: GroupFilter) => void;
  totalLabel: string;
  visibleCount: number;
  onCreate: () => void;
}) {
  const { t } = useI18n();
  return (
    <View>
      <Text style={styles.heading}>{t('groups.title')}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCreate}
        style={({ pressed }) => [styles.create, pressed && styles.pressed]}
      >
        <Text style={styles.createText}>+ {t('groups.createNew')}</Text>
      </Pressable>

      <View style={styles.search}>
        <HugeiconsIcon icon={SearchIcon} size={16} color={colors.subtle} />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder={t('groups.searchPlaceholder')}
          accessibilityLabel={t('groups.searchPlaceholder')}
          placeholderTextColor={colors.subtle}
          style={styles.searchInput}
        />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.filters}
      >
        {filters.map(([value, label]) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === value }}
            onPress={() => onFilterChange(value)}
            style={[
              styles.filter,
              filter === value ? styles.filterActive : styles.filterIdle,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                filter === value
                  ? styles.filterTextActive
                  : styles.filterTextIdle,
              ]}
            >
              {t(label)}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.meta}>
        <Text style={styles.metaText}>{totalLabel}</Text>
        <Text style={styles.metaText}>
          {t('groups.visibleGroups', { count: visibleCount })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: colors.foreground,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 36,
    marginTop: 8,
  },
  create: {
    boxShadow: '0 10px 24px rgba(222, 3, 77, 0.18)',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: 48,
    justifyContent: 'center',
    marginTop: 16,
  },
  pressed: { transform: [{ translateY: 1 }] },
  createText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
  search: {
    boxShadow: '0 6px 16px rgba(15, 23, 42, 0.04)',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    height: 48,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  searchInput: {
    color: colors.foreground,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    height: 48,
    paddingVertical: 0,
  },
  bleed: { marginHorizontal: -16 },
  filters: { gap: 8, marginTop: 16, paddingBottom: 4, paddingHorizontal: 16 },
  filter: {
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterIdle: { backgroundColor: colors.card, borderColor: colors.border },
  filterText: { fontSize: 14, fontWeight: '500', lineHeight: 20 },
  filterTextActive: { color: colors.primaryForeground },
  filterTextIdle: { color: colors.text },
  meta: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  metaText: { color: colors.muted, fontSize: 14 },
});
