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
import { BalanceTab } from './components/balance-tab';
import { PageHeader } from './components/page-header';
import {
  type DateFilterMode,
  ReportFilters,
} from './components/report-filters';
import { SegmentedControl } from './components/segmented-control';
import { type ReportCategory, TotalsTab } from './components/totals-tab';

type Tab = 'balance' | 'totals';

export default function GroupReportsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [tab, setTab] = useState<Tab>('balance');
  const [dateFilterMode, setDateFilterMode] = useState<DateFilterMode>('all');
  const [selectedDay, setSelectedDay] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('');
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const group = groupQuery.data;
  const isPersonalSpace = group?.type === 'personal';
  const activeTab: Tab = isPersonalSpace ? 'totals' : tab;
  const reportRange = useMemo(() => {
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
  const totalsQuery = useQuery({
    ...api.groups.reportTotals.queryOptions({
      params: { id: id ?? '' },
      query: reportRange,
    }),
    enabled: Boolean(id),
  });
  const balancesQuery = useQuery({
    ...api.groups.reportBalances.queryOptions({
      params: { id: id ?? '' },
      query: reportRange,
    }),
    enabled: Boolean(id) && activeTab === 'balance',
  });
  const sharesQuery = useQuery({
    ...api.groups.reportShares.queryOptions({
      params: { id: id ?? '' },
      query: reportRange,
    }),
    enabled: Boolean(id) && activeTab === 'totals',
  });
  const totals = totalsQuery.data ?? null;
  const currencies = Object.keys(totals?.totalsByCurrency ?? {});
  const currency = currencies.includes(selectedCurrency)
    ? selectedCurrency
    : (currencies[0] ?? 'COP');
  const identityOf = (memberId: string, isCurrentUser: boolean) => {
    const member = group?.members.find((item) => item.id === memberId);
    return {
      image: member?.image ?? null,
      email: member?.email ?? null,
      isCurrentUser,
      isOwner: Boolean(member?.userId) && group?.ownerId === member?.userId,
    };
  };
  const balanceMembers = (balancesQuery.data?.memberBalances ?? []).map(
    (member) => ({
      ...member,
      ...identityOf(member.memberId, member.isCurrentUser),
    }),
  );
  const shareMembers = (sharesQuery.data?.memberShares ?? [])
    .map((member) => ({
      memberId: member.memberId,
      name: member.name,
      share: member.shares[currency] ?? 0,
      ...identityOf(member.memberId, member.isCurrentUser),
    }))
    .filter((member) => Math.abs(member.share) > 0)
    .sort((left, right) =>
      left.isCurrentUser !== right.isCurrentUser
        ? left.isCurrentUser
          ? -1
          : 1
        : right.share - left.share,
    );
  const loading =
    totalsQuery.isLoading ||
    (activeTab === 'balance' && balancesQuery.isLoading) ||
    (activeTab === 'totals' && sharesQuery.isLoading);
  const hasError =
    totalsQuery.isError || balancesQuery.isError || sharesQuery.isError;
  const openCategory = (category: ReportCategory) =>
    router.push({
      pathname: `/groups/${id}/reports/category` as never,
      params: {
        categoryKey: category.key,
        ...(category.id ? { categoryId: category.id } : {}),
        categoryName: category.name,
        currency,
        ...(dateFilterMode === 'day' && selectedDay
          ? { startDate: selectedDay, endDate: selectedDay }
          : dateFilterMode === 'range'
            ? {
                ...(startDate ? { startDate } : {}),
                ...(endDate ? { endDate } : {}),
              }
            : {}),
        ...(category.id == null ? { uncategorized: 'true' } : {}),
      },
    });
  const tabs = isPersonalSpace
    ? ([['totals', t('groups.reports.totals')]] as const)
    : ([
        ['balance', t('groups.reports.balance')],
        ['totals', t('groups.reports.totals')],
      ] as const);

  return (
    <SafeAreaView style={styles.screen}>
      <PageHeader
        title={t('groups.reports.title')}
        backLabel={t('common.back')}
        onBack={() => router.replace(`/groups/${id}` as never)}
      />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.segmentedCard}>
          <SegmentedControl
            options={tabs}
            value={activeTab}
            onChange={setTab}
          />
        </View>
        <ReportFilters
          mode={dateFilterMode}
          selectedDay={selectedDay}
          startDate={startDate}
          endDate={endDate}
          currencies={currencies}
          currency={currency}
          onModeChange={(mode) => {
            setDateFilterMode(mode);
            if (mode !== 'all') return;
            setSelectedDay('');
            setStartDate('');
            setEndDate('');
          }}
          onSelectedDayChange={setSelectedDay}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onCurrencyChange={
            activeTab === 'totals' ? setSelectedCurrency : undefined
          }
        />
        {loading ? (
          <View style={styles.loading}>
            <Spinner color={colors.primary} />
          </View>
        ) : null}
        {hasError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {t('groups.reports.loadFailed')}
            </Text>
            <Button
              variant="outline"
              onPress={() => {
                void totalsQuery.refetch();
                if (activeTab === 'balance') void balancesQuery.refetch();
                else void sharesQuery.refetch();
              }}
            >
              <Text style={styles.outlineText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : null}
        {!loading && !hasError && activeTab === 'balance' ? (
          <BalanceTab members={balanceMembers} />
        ) : null}
        {!loading && !hasError && activeTab === 'totals' && totals ? (
          <TotalsTab
            totals={totals}
            currency={currency}
            shareMembers={shareMembers}
            onOpenMember={(memberId) =>
              router.push(`/groups/${id}/member/${memberId}` as never)
            }
            onOpenCategory={openCategory}
          />
        ) : null}
      </ScrollView>
      {activeTab === 'balance' ? (
        <View style={styles.footer}>
          <Button
            size="lg"
            style={styles.settleButton}
            onPress={() => router.push(`/groups/${id}/settle` as never)}
          >
            <Text style={styles.settleText}>
              {t('groups.reports.settleDebts')}
            </Text>
          </Button>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  content: { paddingBottom: 24, paddingHorizontal: 16 },
  scroll: { flex: 1 },
  segmentedCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
    padding: 8,
  },
  loading: { paddingVertical: 24 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    marginTop: 16,
    padding: 16,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  outlineText: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  footer: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  settleButton: { backgroundColor: '#030712', borderColor: '#030712' },
  settleText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
});
