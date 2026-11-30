import {
  useInfiniteQuery,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as SecureStore from 'expo-secure-store';
import { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  SectionList,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import {
  cacheGroupExpenses,
  readCachedGroupExpenses,
} from '@/lib/group-expense-cache';
import { formatCurrency, useI18n } from '@/lib/i18n';
import {
  getPendingExpenses,
  syncPendingExpenses,
} from '@/lib/offline-expense-queue';
import { colors } from '@/theme';
import { BalancesSection } from './components/balances-section';
import { ExpenseOptionsDrawer } from './components/expense-options-drawer';
import {
  ExpenseRow,
  PendingExpenseRow,
  type TimelineExpense,
} from './components/expense-row';
import { GroupDetailHeader } from './components/group-detail-header';
import { groupByDay } from './components/group-format';
import { InviteQrDrawer, inviteLink } from './components/invite-qr-drawer';
import { ParticipantsStrip } from './components/participants-strip';

const sheetColor = '#F3F3F3';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { back, push } = useRouter();
  const queryClient = useQueryClient();
  const insets = useSafeAreaInsets();
  const { locale, t } = useI18n();
  const [pinnedExpenseIds, setPinnedExpenseIds] = useState<string[]>([]);
  const [showQr, setShowQr] = useState(false);
  const [selectedExpense, setSelectedExpense] =
    useState<TimelineExpense | null>(null);
  useEffect(() => {
    if (!id) return;
    void SecureStore.getItemAsync(`vornway:expense-pins:${id}`).then(
      (value) => {
        if (!value) return;
        try {
          const parsed = JSON.parse(value) as unknown;
          if (Array.isArray(parsed)) {
            setPinnedExpenseIds(
              parsed.filter((item): item is string => typeof item === 'string'),
            );
          }
        } catch {
          // Ignore malformed local pin state.
        }
      },
    );
  }, [id]);
  useEffect(() => {
    if (!id) return;
    void syncPendingExpenses().then(() => {
      void queryClient.invalidateQueries({ queryKey: api.groups.key() });
      void queryClient.invalidateQueries({
        queryKey: ['offline-pending-expenses', id],
      });
    });
  }, [id, queryClient]);
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const expensesQuery = useInfiniteQuery({
    ...api.groups.listExpenses.infiniteQueryOptions({
      params: { id: id ?? '' },
      query: { limit: 50 },
    }),
    enabled: Boolean(id),
  });
  const expensePages = expensesQuery.data?.pages;
  useEffect(() => {
    const loaded = expensePages?.flatMap((page) => page.data) ?? [];
    if (!id || loaded.length === 0) return;
    void cacheGroupExpenses(id, loaded).catch(() => undefined);
    queryClient.setQueryData(
      ['cached-group-expenses', id],
      (current: { id: string }[] = []) => {
        const merged = new Map(current.map((expense) => [expense.id, expense]));
        for (const expense of loaded) merged.set(expense.id, expense);
        return [...merged.values()];
      },
    );
  }, [expensePages, id, queryClient]);
  const pinnedExpenseQueries = useQueries({
    queries: pinnedExpenseIds.map((expenseId) => ({
      ...api.groups.getExpense.queryOptions({
        params: { id: id ?? '', expenseId },
      }),
      enabled: Boolean(id && expenseId),
    })),
  });
  const pendingExpensesQuery = useQuery({
    queryKey: ['offline-pending-expenses', id],
    enabled: Boolean(id),
    queryFn: async () => {
      const pending = await getPendingExpenses();
      return pending.filter((item) => item.groupId === id);
    },
  });
  const cachedExpensesQuery = useQuery({
    queryKey: ['cached-group-expenses', id],
    enabled: Boolean(id),
    queryFn: () => readCachedGroupExpenses(id ?? ''),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const deleteExpenseMutation = useMutation({
    mutationFn: (expenseId: string) =>
      api.groups.removeExpense.request({
        params: { id: id ?? '', expenseId },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: api.groups.key() }),
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      ]);
    },
  });
  const group = groupQuery.data ?? null;
  const expenses = expensePages?.flatMap((page) => page.data) ?? [];
  const visibleExpenses: TimelineExpense[] =
    expenses.length > 0
      ? expenses
      : expensesQuery.isError
        ? (cachedExpensesQuery.data ?? [])
        : [];
  const pinnedExpenses = pinnedExpenseQueries.flatMap((query) =>
    query.data ? [query.data] : [],
  );
  const orderedExpenses = Array.from(
    new Map(
      [...visibleExpenses, ...pinnedExpenses].map((expense) => [
        expense.id,
        expense as TimelineExpense,
      ]),
    ).values(),
  ).sort(
    (left, right) =>
      Number(pinnedExpenseIds.includes(right.id)) -
        Number(pinnedExpenseIds.includes(left.id)) ||
      dateValue(right.date) - dateValue(left.date),
  );
  const sections = groupByDay(orderedExpenses, locale, {
    today: t('groups.detail.today'),
    yesterday: t('groups.detail.yesterday'),
  }).map((day) => ({ title: day.label, data: day.items }));
  const pendingExpenses = pendingExpensesQuery.data ?? [];
  const isLoading = groupQuery.isLoading || expensesQuery.isLoading;
  const hasError =
    groupQuery.isError ||
    (expensesQuery.isError && visibleExpenses.length === 0);
  const togglePin = (expenseId: string) => {
    if (!id) return;
    setPinnedExpenseIds((current) => {
      const next = current.includes(expenseId)
        ? current.filter((item) => item !== expenseId)
        : [...current, expenseId];
      void SecureStore.setItemAsync(
        `vornway:expense-pins:${id}`,
        JSON.stringify(next),
      );
      return next;
    });
  };
  const confirmDelete = (expense: TimelineExpense) => {
    setSelectedExpense(null);
    Alert.alert(
      t(
        expense.isSettlement
          ? 'groups.detail.deleteSettlementTitle'
          : 'groups.detail.deleteExpenseTitle',
      ),
      t('groups.detail.deleteMovementConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('groups.detail.delete'),
          style: 'destructive',
          onPress: () => deleteExpenseMutation.mutate(expense.id),
        },
      ],
    );
  };
  const openExpense = (expenseId: string) =>
    push(`/groups/${id}/expense/${expenseId}` as never);

  const listHeader = (
    <>
      {group ? (
        <GroupDetailHeader
          group={group}
          onBack={back}
          onOpenQr={() => setShowQr(true)}
          onCreateExpense={() => push(`/groups/${id}/add-expense` as never)}
          onSettle={() => push(`/groups/${id}/settle` as never)}
          onOpenReports={() => push(`/groups/${id}/reports` as never)}
          onOpenSettings={() => push(`/groups/${id}/settings` as never)}
        />
      ) : null}
      <View style={styles.sheetTop}>
        <View style={styles.handle} />
        {group && group.type !== 'personal' ? (
          <ParticipantsStrip
            members={group.members}
            participantCount={group.participantCount}
            onOpenParticipants={() =>
              push(`/groups/${id}/participants` as never)
            }
          />
        ) : null}
        {isLoading ? <Spinner color={colors.primary} /> : null}
        {!isLoading && hasError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {t('groups.detail.loadFailed')}
            </Text>
            <Button
              variant="outline"
              onPress={() => {
                void groupQuery.refetch();
                void expensesQuery.refetch();
              }}
            >
              <Text style={styles.outlineText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : null}
        {pendingExpenses.map((pending) => (
          <PendingExpenseRow
            key={pending.id}
            description={String(
              pending.payload.description ?? t('groups.detail.pendingExpense'),
            )}
            amount={formatCurrency(
              String(pending.payload.currency ?? 'COP'),
              Number(pending.payload.amount ?? 0),
              locale,
            )}
          />
        ))}
        {group && !isLoading && visibleExpenses.length === 0 ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>💸</Text>
            </View>
            <Text style={styles.emptyTitle}>
              {t('groups.detail.emptyExpensesTitle')}
            </Text>
            <Text style={styles.emptyCopy}>
              {pendingExpenses.length > 0
                ? t('groups.detail.pendingRest')
                : t('groups.detail.emptyExpensesCopy')}
            </Text>
          </View>
        ) : null}
      </View>
    </>
  );

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <SectionList
        sections={sections}
        keyExtractor={(expense) => expense.id}
        stickySectionHeadersEnabled={false}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={listHeader}
        renderSectionHeader={({ section }) =>
          section.title ? (
            <Text style={styles.dayLabel}>{section.title}</Text>
          ) : null
        }
        renderItem={({ item }) => (
          <View style={styles.item}>
            <ExpenseRow
              expense={item}
              isPinned={pinnedExpenseIds.includes(item.id)}
              onOpen={openExpense}
              onOpenOptions={setSelectedExpense}
            />
          </View>
        )}
        ListFooterComponent={
          <View style={[styles.footer, { paddingBottom: 152 + insets.bottom }]}>
            {expensesQuery.isFetchingNextPage ? (
              <Text style={styles.loadingMore}>
                {t('groups.detail.loadingMore')}
              </Text>
            ) : null}
            {group ? (
              <BalancesSection
                group={group}
                onOpenMember={(memberId) =>
                  push(`/groups/${id}/member/${memberId}` as never)
                }
              />
            ) : null}
          </View>
        }
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (expensesQuery.hasNextPage && !expensesQuery.isFetchingNextPage) {
            void expensesQuery.fetchNextPage();
          }
        }}
        refreshControl={
          <RefreshControl
            refreshing={groupQuery.isRefetching || expensesQuery.isRefetching}
            onRefresh={() => {
              void Promise.all([groupQuery.refetch(), expensesQuery.refetch()]);
            }}
            tintColor={colors.primaryForeground}
            colors={[colors.primary]}
          />
        }
      />
      <InviteQrDrawer
        open={showQr}
        onOpenChange={setShowQr}
        title={t('groups.detail.qrCodeTitle')}
        description={group?.name ?? ''}
        inviteCode={group?.inviteCode}
        qrLabel={t('groups.settings.qrAlt', { name: group?.name ?? '' })}
      >
        <Text style={styles.qrCopy}>{t('groups.detail.qrScanCopy')}</Text>
        <Button
          variant="outline"
          disabled={!group?.inviteCode}
          onPress={() => {
            if (!group?.inviteCode) return;
            void Share.share({
              message: t('groups.detail.shareInviteMessage', {
                name: group.name,
                url: inviteLink(group.inviteCode),
              }),
            });
          }}
        >
          <Text style={styles.outlineText}>{t('groups.detail.shareLink')}</Text>
        </Button>
      </InviteQrDrawer>
      <ExpenseOptionsDrawer
        expense={selectedExpense}
        isPinned={
          selectedExpense
            ? pinnedExpenseIds.includes(selectedExpense.id)
            : false
        }
        isDeleting={deleteExpenseMutation.isPending}
        onClose={() => setSelectedExpense(null)}
        onEdit={(expense) => {
          setSelectedExpense(null);
          push({
            pathname: '/groups/[id]/add-expense',
            params: { id, expenseId: expense.id },
          } as never);
        }}
        onTogglePin={(expense) => {
          togglePin(expense.id);
          setSelectedExpense(null);
        }}
        onDelete={confirmDelete}
      />
    </View>
  );
}

function dateValue(value: string | undefined) {
  const time = value ? new Date(value).getTime() : Number.NaN;
  return Number.isNaN(time) ? 0 : time;
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#100B0C', flex: 1 },
  list: { flex: 1 },
  listContent: { flexGrow: 1 },
  sheetTop: {
    backgroundColor: sheetColor,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    boxShadow: '0 -16px 40px rgba(0, 0, 0, 0.16)',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: '#D0D0D0',
    borderRadius: 999,
    height: 4,
    width: 96,
  },
  dayLabel: {
    backgroundColor: sheetColor,
    color: '#555555',
    fontSize: 14,
    fontWeight: '500',
    paddingBottom: 8,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  item: {
    backgroundColor: sheetColor,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  footer: { backgroundColor: sheetColor, flexGrow: 1, paddingHorizontal: 16 },
  loadingMore: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: '#E5E7EB',
    borderRadius: 28,
    borderStyle: 'dashed',
    borderWidth: 1,
    marginBottom: 28,
    paddingHorizontal: 24,
    paddingVertical: 56,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 16,
    width: 56,
  },
  emptyEmoji: { fontSize: 24, lineHeight: 30 },
  emptyTitle: { color: colors.heading, fontSize: 16, fontWeight: '600' },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    textAlign: 'center',
  },
  qrCopy: { color: colors.muted, fontSize: 14, lineHeight: 20 },
});
