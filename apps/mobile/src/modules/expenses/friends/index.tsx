import { useInfiniteQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import {
  type ExpenseEntryFriend,
  useExpenseEntryData,
} from '../hooks/use-expense-entry-data';
import {
  ExpenseCard,
  ExpenseCardSkeleton,
  ExpensesEmptyState,
  type FriendExpense,
} from './components/expense-card';
import { type ExpenseFilter, FriendsHeader } from './components/friends-header';

export default function ExpensesScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { data: session } = authClient.useSession();
  const currentUserId = (session as { user?: { id?: string | null } } | null)
    ?.user?.id;
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ExpenseFilter>('all');
  const { recentFriends, isLoading: friendsLoading } = useExpenseEntryData();
  const expensesQuery = useInfiniteQuery(
    api.quickSplits.listExpenses.infiniteQueryOptions({ query: { limit: 50 } }),
  );
  const expenses = expensesQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const visible = expenses.filter((item) => {
    const matchesSearch =
      `${item.description} ${item.quickSplitName} ${item.paidBy.name} ${item.participants.map((participant) => participant.name).join(' ')}`
        .toLowerCase()
        .includes(search.toLowerCase());
    const balance = item.currentUserBalance;
    const matchesFilter =
      filter === 'all' ||
      (filter === 'settled' && balance === 0) ||
      (filter === 'owed' && balance > 0) ||
      (filter === 'owe' && balance < 0);
    return matchesSearch && matchesFilter;
  });
  const friends = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase('es-CO');
    return recentFriends
      .filter((friend) =>
        normalizedSearch
          ? friend.name.toLocaleLowerCase('es-CO').includes(normalizedSearch)
          : true,
      )
      .slice(0, 12);
  }, [recentFriends, search]);
  const openNewExpense = () =>
    router.push({
      pathname: '/expenses/new',
      params: { from: 'friends' },
    } as never);
  const openQuickSplit = (friend: ExpenseEntryFriend) =>
    router.push({
      pathname: '/expenses/quick-split',
      params: {
        from: 'friends',
        participants: friend.name,
        participantData: JSON.stringify([
          {
            name: friend.name,
            ...(friend.userId ? { userId: friend.userId } : {}),
          },
        ]),
      },
    } as never);
  const renderExpense = ({ item }: { item: FriendExpense }) => (
    <ExpenseCard
      expense={item}
      isPaidByCurrentUser={item.paidBy.userId === currentUserId}
      onPress={() =>
        router.push({
          pathname: '/expenses/friends/[quickSplitId]/[expenseId]',
          params: {
            quickSplitId: item.quickSplitId,
            expenseId: item.id,
            from: 'friends',
          },
        } as never)
      }
    />
  );

  return (
    <Screen>
      <FlatList
        data={expensesQuery.isLoading || expensesQuery.isError ? [] : visible}
        keyExtractor={(item) => item.id}
        renderItem={renderExpense}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Separator}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={expensesQuery.isRefetching}
            onRefresh={() => void expensesQuery.refetch()}
            tintColor={colors.primary}
          />
        }
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (expensesQuery.hasNextPage && !expensesQuery.isFetchingNextPage) {
            void expensesQuery.fetchNextPage();
          }
        }}
        ListHeaderComponent={
          <FriendsHeader
            search={search}
            onSearchChange={setSearch}
            filter={filter}
            onFilterChange={setFilter}
            friends={friends}
            friendsLoading={friendsLoading}
            onNewExpense={openNewExpense}
            onSelectFriend={openQuickSplit}
          />
        }
        ListEmptyComponent={
          expensesQuery.isLoading ? (
            <SkeletonStack count={3} />
          ) : expensesQuery.isError ? (
            <ExpensesEmptyState message={t('friendsExpenses.loadError')}>
              <Button
                size="sm"
                style={styles.retry}
                onPress={() => void expensesQuery.refetch()}
              >
                <Text style={styles.retryText}>{t('common.retry')}</Text>
              </Button>
            </ExpensesEmptyState>
          ) : (
            <ExpensesEmptyState
              message={
                expenses.length === 0
                  ? t('friendsExpenses.empty')
                  : t('friendsExpenses.noResults')
              }
            />
          )
        }
        ListFooterComponent={
          expensesQuery.isFetchingNextPage ? (
            <View style={styles.footer}>
              <SkeletonStack count={2} />
            </View>
          ) : undefined
        }
      />
    </Screen>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

function SkeletonStack({ count }: { count: number }) {
  return (
    <View style={styles.skeletons}>
      {Array.from({ length: count }, (_, index) => (
        <ExpenseCardSkeleton key={index} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 152, paddingHorizontal: 16, paddingTop: 24 },
  separator: { height: 16 },
  skeletons: { gap: 16 },
  footer: { marginTop: 32 },
  retry: { marginTop: 8 },
  retryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
