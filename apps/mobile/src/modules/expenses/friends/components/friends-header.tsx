import { Add01Icon, SearchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import type { ExpenseEntryFriend } from '../../hooks/use-expense-entry-data';
import { toInitials } from './format';

export type ExpenseFilter = 'all' | 'settled' | 'owed' | 'owe';

const filters: [ExpenseFilter, MessageKey][] = [
  ['all', 'friendsExpenses.filterAll'],
  ['settled', 'friendsExpenses.filterSettled'],
  ['owed', 'friendsExpenses.filterOwed'],
  ['owe', 'friendsExpenses.filterOwe'],
];

export function FriendsHeader({
  search,
  onSearchChange,
  filter,
  onFilterChange,
  friends,
  friendsLoading,
  onNewExpense,
  onSelectFriend,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filter: ExpenseFilter;
  onFilterChange: (value: ExpenseFilter) => void;
  friends: ExpenseEntryFriend[];
  friendsLoading: boolean;
  onNewExpense: () => void;
  onSelectFriend: (friend: ExpenseEntryFriend) => void;
}) {
  const { t } = useI18n();
  return (
    <View>
      <Text style={styles.heading}>{t('friendsExpenses.title')}</Text>
      <Button onPress={onNewExpense} style={styles.newExpense}>
        <HugeiconsIcon
          icon={Add01Icon}
          size={16}
          color={colors.primaryForeground}
        />
        <Text style={styles.newExpenseText}>
          {t('friendsExpenses.newExpense')}
        </Text>
      </Button>

      <View style={styles.search}>
        <HugeiconsIcon icon={SearchIcon} size={16} color="#797979" />
        <TextInput
          value={search}
          onChangeText={onSearchChange}
          placeholder={t('friendsExpenses.searchPlaceholder')}
          accessibilityLabel={t('friendsExpenses.searchPlaceholder')}
          placeholderTextColor="#797979"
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

      <Text style={[styles.sectionTitle, styles.friendsTitle]}>
        {t('friendsExpenses.friendsTitle')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.friends}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onNewExpense}
          style={styles.friend}
        >
          <View style={[styles.avatar, styles.addAvatar]}>
            <HugeiconsIcon icon={Add01Icon} size={16} color={colors.primary} />
          </View>
          <Text numberOfLines={1} style={styles.friendName}>
            {t('friendsExpenses.addFriend')}
          </Text>
        </Pressable>
        {friendsLoading
          ? Array.from({ length: 5 }, (_, index) => (
              <View key={index} style={styles.friend}>
                <Skeleton style={styles.avatar} />
                <Skeleton style={styles.nameSkeleton} />
              </View>
            ))
          : friends.map((friend) => (
              <Pressable
                key={friend.id}
                accessibilityRole="button"
                onPress={() => onSelectFriend(friend)}
                style={styles.friend}
              >
                {friend.image ? (
                  <Image
                    source={friend.image}
                    style={styles.avatar}
                    contentFit="cover"
                  />
                ) : (
                  <View style={[styles.avatar, styles.fallbackAvatar]}>
                    <Text style={styles.initials}>
                      {toInitials(friend.name)}
                    </Text>
                  </View>
                )}
                <Text numberOfLines={1} style={styles.friendName}>
                  {friend.name}
                </Text>
              </Pressable>
            ))}
      </ScrollView>

      <Text style={[styles.sectionTitle, styles.expensesTitle]}>
        {t('friendsExpenses.expensesTitle')}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    color: '#1E1E1E',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  newExpense: { gap: 6, marginTop: 16, width: '100%' },
  newExpenseText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
  search: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D9D9D9',
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 40,
    marginTop: 32,
    paddingLeft: 16,
    paddingRight: 16,
  },
  searchInput: {
    color: '#1E1E1E',
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    height: 40,
    paddingVertical: 0,
  },
  bleed: { marginHorizontal: -16 },
  filters: { gap: 8, marginTop: 16, paddingHorizontal: 16 },
  filter: {
    borderRadius: radii.full,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  filterActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterIdle: { backgroundColor: colors.card, borderColor: '#D9D9D9' },
  filterText: { fontSize: 14, fontWeight: '500' },
  filterTextActive: { color: colors.primaryForeground },
  filterTextIdle: { color: '#4C4C4C' },
  sectionTitle: {
    color: '#1E1E1E',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  friendsTitle: { marginTop: 32 },
  friends: { gap: 16, marginTop: 16, paddingBottom: 4, paddingHorizontal: 16 },
  friend: { alignItems: 'center', gap: 8, width: 48 },
  avatar: { borderRadius: radii.full, height: 40, width: 40 },
  addAvatar: {
    alignItems: 'center',
    backgroundColor: '#FFF0F5',
    borderColor: colors.primary,
    borderStyle: 'dashed',
    borderWidth: 1,
    justifyContent: 'center',
  },
  fallbackAvatar: {
    alignItems: 'center',
    backgroundColor: '#E7E7E7',
    justifyContent: 'center',
  },
  initials: { color: '#4C4C4C', fontSize: 14, fontWeight: '500' },
  friendName: {
    color: '#4C4C4C',
    fontSize: 12,
    textAlign: 'center',
    width: 56,
  },
  nameSkeleton: { height: 12, minHeight: 12, width: 44 },
  expensesTitle: { marginBottom: 16, marginTop: 32 },
});
