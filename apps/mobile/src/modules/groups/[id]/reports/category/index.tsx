import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { toDayBoundary } from '@/modules/groups/date-boundary';
import { colors } from '@/theme';
import { PageHeader } from '../components/page-header';
import {
  type DateFilterMode,
  ReportFilters,
} from '../components/report-filters';
import { CategoryHistory } from './components/category-history';
import { CategoryParticipants } from './components/category-participants';
import { CategorySummary } from './components/category-summary';

export default function GroupCategoryReportScreen() {
  const {
    id,
    categoryKey,
    categoryId,
    categoryName,
    uncategorized,
    currency: initialCurrency,
    startDate: initialStartDate,
    endDate: initialEndDate,
  } = useLocalSearchParams<{
    id: string;
    categoryKey?: string;
    categoryId?: string;
    categoryName?: string;
    uncategorized?: string;
    currency?: string;
    startDate?: string;
    endDate?: string;
  }>();
  const router = useRouter();
  const { t } = useI18n();
  const [startDate, setStartDate] = useState(
    () => initialStartDate?.slice(0, 10) ?? '',
  );
  const [endDate, setEndDate] = useState(
    () => initialEndDate?.slice(0, 10) ?? '',
  );
  const [dateFilterMode, setDateFilterMode] = useState<DateFilterMode>(
    initialStartDate || initialEndDate ? 'range' : 'all',
  );
  const [selectedDay, setSelectedDay] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState(
    initialCurrency ?? '',
  );
  const [selectedParticipantIds, setSelectedParticipantIds] = useState<
    string[]
  >([]);
  const reportQuery = useMemo(() => {
    const rangeStart = dateFilterMode === 'day' ? selectedDay : startDate;
    const rangeEnd = dateFilterMode === 'day' ? selectedDay : endDate;
    const start = toDayBoundary(rangeStart, false);
    const end = toDayBoundary(rangeEnd, true);
    return {
      range: dateFilterMode === 'all' ? ('all' as const) : ('custom' as const),
      ...(start ? { startDate: start } : {}),
      ...(end ? { endDate: end } : {}),
    };
  }, [dateFilterMode, endDate, selectedDay, startDate]);
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const totalsQuery = useQuery({
    ...api.groups.reportTotals.queryOptions({
      params: { id: id ?? '' },
      query: reportQuery,
    }),
    enabled: Boolean(id),
  });
  const sharesQuery = useQuery({
    ...api.groups.reportShares.queryOptions({
      params: { id: id ?? '' },
      query: reportQuery,
    }),
    enabled: Boolean(id),
  });
  const totals = totalsQuery.data ?? null;
  const currencies = Object.keys(totals?.totalsByCurrency ?? {});
  const currency = currencies.includes(selectedCurrency)
    ? selectedCurrency
    : (currencies[0] ?? 'COP');
  const category = totals?.categoriesByCurrency[currency]?.find(
    (item) => item.key === categoryKey || item.id === categoryId,
  );
  const countQuery = useQuery({
    ...api.groups.reportCategoryCount.queryOptions({
      params: { id: id ?? '' },
      query: {
        ...reportQuery,
        currency,
        ...(categoryId ? { categoryId } : {}),
        ...(uncategorized === 'true' ? { uncategorized: true } : {}),
        ...(selectedParticipantIds.length > 0
          ? { participantIds: selectedParticipantIds.join(',') }
          : {}),
      },
    }),
    enabled: Boolean(id && (categoryId || categoryKey)),
  });
  const name =
    category?.name ?? categoryName ?? t('groups.reports.categoryFallback');
  const amount = category?.amount ?? 0;
  const categoryColor = category?.fill ?? '#14B8A6';
  const total = totals?.totalsByCurrency[currency] ?? 0;
  const percentage = total > 0 ? (amount / total) * 100 : 0;
  const members = groupQuery.data?.members ?? [];
  const participantShares = sharesQuery.data?.memberShares ?? [];
  const historyQuery = useQuery({
    queryKey: [
      'group-report-category-history',
      id,
      categoryId,
      categoryKey,
      reportQuery,
      selectedParticipantIds,
    ],
    enabled: Boolean(id && (categoryId || categoryKey) && members.length > 0),
    queryFn: async () => {
      const memberIds =
        selectedParticipantIds.length > 0
          ? selectedParticipantIds
          : members.map((member) => member.id);
      const responses = await Promise.all(
        memberIds.map(async (memberId) => {
          const page = await api.groups.listMemberExpenses
            .request({
              params: { id: id ?? '', memberId },
              query: {
                limit: 100,
                ...(reportQuery.startDate
                  ? { startDate: reportQuery.startDate }
                  : {}),
                ...(reportQuery.endDate
                  ? { endDate: reportQuery.endDate }
                  : {}),
              },
            })
            .catch(() => null);
          return page?.data ?? [];
        }),
      );
      const unique = new Map<string, (typeof responses)[number][number]>();
      for (const expense of responses.flat()) unique.set(expense.id, expense);
      return Array.from(unique.values())
        .filter((expense) => {
          if (expense.currency !== currency) return false;
          if (categoryId) return expense.category?.id === categoryId;
          if (uncategorized === 'true' || categoryKey === 'uncategorized') {
            return !expense.category;
          }
          return expense.category?.name === name;
        })
        .sort(
          (left, right) =>
            new Date(right.date).getTime() - new Date(left.date).getTime(),
        );
    },
  });
  const historyExpenses = historyQuery.data ?? [];
  const expenseCount =
    countQuery.data && 'expenseCount' in countQuery.data
      ? countQuery.data.expenseCount
      : 0;
  const categoryShareKey =
    uncategorized === 'true'
      ? 'Sin categoría::'
      : (categoryKey ?? (categoryId || 'Sin categoría::'));
  const participants = members.map((member) => ({
    memberId: member.id,
    name: member.name,
    image: member.image,
    email: member.email,
    isCurrentUser: member.isCurrentUser,
    isOwner:
      Boolean(member.userId) && groupQuery.data?.ownerId === member.userId,
    selected: selectedParticipantIds.includes(member.id),
    amount:
      participantShares.find((item) => item.memberId === member.id)
        ?.categorySharesByCurrency?.[currency]?.[categoryShareKey] ?? 0,
  }));
  const hasFilters =
    dateFilterMode !== 'all' || selectedParticipantIds.length > 0;
  const clearFilters = () => {
    setDateFilterMode('all');
    setSelectedDay('');
    setStartDate('');
    setEndDate('');
    setSelectedParticipantIds([]);
  };
  return (
    <SafeAreaView style={styles.screen}>
      <PageHeader
        title={t('groups.reports.categoryDetailTitle')}
        backLabel={t('common.back')}
        onBack={() => router.replace(`/groups/${id}/reports` as never)}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {totalsQuery.isLoading ? (
          <View style={styles.loading}>
            <Spinner color={colors.primary} />
          </View>
        ) : totalsQuery.isError || groupQuery.isError || sharesQuery.isError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {t('groups.reports.categoryLoadFailed')}
            </Text>
            <Button
              variant="outline"
              onPress={() => {
                void totalsQuery.refetch();
                void groupQuery.refetch();
                void sharesQuery.refetch();
              }}
            >
              <Text style={styles.outlineText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : (
          <>
            <ReportFilters
              mode={dateFilterMode}
              selectedDay={selectedDay}
              startDate={startDate}
              endDate={endDate}
              currencies={currencies}
              currency={currency}
              onModeChange={setDateFilterMode}
              onSelectedDayChange={setSelectedDay}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              onCurrencyChange={setSelectedCurrency}
            />
            {hasFilters ? (
              <Button
                variant="ghost"
                size="sm"
                onPress={clearFilters}
                style={styles.clear}
              >
                <Text style={styles.clearText}>
                  {t('groups.reports.clearFilters')}
                </Text>
              </Button>
            ) : null}
            <CategorySummary
              name={name}
              color={categoryColor}
              currency={currency}
              amount={amount}
              expenseCount={expenseCount}
              percentage={percentage}
            />
            <CategoryParticipants
              participants={participants}
              currency={currency}
              onToggle={(memberId) =>
                setSelectedParticipantIds((current) =>
                  current.includes(memberId)
                    ? current.filter((value) => value !== memberId)
                    : [...current, memberId],
                )
              }
            />
            <CategoryHistory
              expenses={historyExpenses}
              expenseCount={expenseCount}
              color={categoryColor}
              isLoading={historyQuery.isLoading}
              onOpenExpense={(expenseId) =>
                router.push(`/groups/${id}/expense/${expenseId}` as never)
              }
            />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  content: { gap: 16, paddingBottom: 32, paddingHorizontal: 16 },
  loading: { paddingVertical: 24 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  outlineText: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  clear: { alignSelf: 'flex-start', marginTop: -8 },
  clearText: { color: colors.primary, fontSize: 14, fontWeight: '500' },
});
