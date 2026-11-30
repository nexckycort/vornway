import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { formatCurrency, type MessageKey, useI18n } from '@/lib/i18n';
import { toDayBoundary } from '@/modules/groups/date-boundary';
import { colors } from '@/theme';
import { MemberAvatar } from '../../components/member-avatar';
import { PageLayout, pageStyles } from '../../components/page-layout';
import { MemberExpenseRow } from './member-expense-row';

export default function GroupMemberExpensesScreen() {
  const { id, memberId, categoryId, categoryName, uncategorized } =
    useLocalSearchParams<{
      id: string;
      memberId: string;
      categoryId?: string;
      categoryName?: string;
      uncategorized?: string;
    }>();
  const { push, replace } = useRouter();
  const { locale, t } = useI18n();
  const [paidOnly, setPaidOnly] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const start = toDayBoundary(startDate, false);
  const end = toDayBoundary(endDate, true);
  const expensesQuery = useInfiniteQuery({
    ...api.groups.listMemberExpenses.infiniteQueryOptions({
      params: { id: id ?? '', memberId: memberId ?? '' },
      query: {
        limit: 50,
        ...(paidOnly ? { paidOnly: true } : {}),
        ...(start ? { startDate: start } : {}),
        ...(end ? { endDate: end } : {}),
        ...(categoryId ? { categoryId } : {}),
        ...(uncategorized === 'true' ? { uncategorized: true } : {}),
      },
    }),
    enabled: Boolean(id && memberId),
  });
  const member = groupQuery.data?.members.find((item) => item.id === memberId);
  const summary = expensesQuery.data?.pages[0]?.summary;
  const expenses = expensesQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const summaryEntries = Object.entries(summary?.spentByCurrency ?? {}).sort(
    ([left], [right]) => left.localeCompare(right),
  );
  const paidEntries = paidOnly
    ? Object.entries(summary?.grossPaidByCurrency ?? {}).sort(
        ([left], [right]) => left.localeCompare(right),
      )
    : [];
  const scope = filterScope(paidOnly, categoryName, Boolean(start && end));
  const category = categoryName ?? '';
  const openExpense = (expenseId: string) =>
    push(`/groups/${id}/expense/${expenseId}` as never);

  return (
    <PageLayout
      title={
        member
          ? categoryName
            ? t('groups.detail.memberCategoryExpensesTitle', {
                name: member.name,
                category,
              })
            : t('groups.detail.memberExpensesTitle', { name: member.name })
          : t('groups.detail.participantExpensesTitle')
      }
      onBack={() =>
        replace({
          pathname: '/groups/[id]/reports',
          params: { id, tab: 'totales' },
        } as never)
      }
    >
      <ScrollView
        contentContainerStyle={[pageStyles.content, styles.content]}
        onMomentumScrollEnd={(event) => {
          const { layoutMeasurement, contentOffset, contentSize } =
            event.nativeEvent;
          if (
            layoutMeasurement.height + contentOffset.y >=
              contentSize.height - 160 &&
            expensesQuery.hasNextPage &&
            !expensesQuery.isFetchingNextPage
          ) {
            void expensesQuery.fetchNextPage();
          }
        }}
      >
        {groupQuery.isLoading ? (
          <View style={styles.card}>
            <Text style={pageStyles.muted}>
              {t('groups.detail.memberLoading')}
            </Text>
          </View>
        ) : null}
        {!groupQuery.isLoading && !member ? (
          <View style={styles.warning}>
            <Text style={styles.warningText}>
              {t('groups.detail.memberMissing')}
            </Text>
          </View>
        ) : null}
        {member ? (
          <>
            <View style={styles.card}>
              <View style={styles.identity}>
                <MemberAvatar name={member.name} image={member.image} />
                <View style={styles.identityCopy}>
                  <Text numberOfLines={1} style={styles.name}>
                    {member.name}
                    {member.isCurrentUser ? (
                      <Text style={styles.you}> {t('groups.detail.you')}</Text>
                    ) : null}
                  </Text>
                  <Text numberOfLines={1} style={styles.small}>
                    {member.email ?? t('groups.detail.unlinked')}
                  </Text>
                </View>
              </View>
              <Text style={styles.filterCopy}>
                {t(filterCopyKeys[scope], {
                  category: category.toLowerCase(),
                })}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>
                {t('groups.detail.memberSummaryTitle')}
              </Text>
              <Text style={[styles.small, styles.sectionHint]}>
                {t(
                  paidOnly
                    ? 'groups.detail.memberSummaryPaidCopy'
                    : 'groups.detail.memberSummaryRelatedCopy',
                )}
              </Text>
              {summaryEntries.length > 0 || paidEntries.length > 0 ? (
                <View style={styles.tiles}>
                  {summaryEntries.map(([currency, amount]) => (
                    <View key={`share-${currency}`} style={styles.tile}>
                      <Text style={styles.tileLabel}>
                        {t(
                          paidOnly
                            ? 'groups.detail.memberShareInCurrency'
                            : 'groups.detail.memberTotalInCurrency',
                          { currency },
                        )}
                      </Text>
                      <Text style={styles.tileValue}>
                        {formatCurrency(currency, amount, locale)}
                      </Text>
                    </View>
                  ))}
                  {paidEntries.map(([currency, amount]) => (
                    <View
                      key={`paid-${currency}`}
                      style={[styles.tile, styles.paidTile]}
                    >
                      <Text style={styles.tileLabel}>
                        {t('groups.detail.memberTotalPaidInCurrency', {
                          currency,
                        })}
                      </Text>
                      <Text style={styles.tileValue}>
                        {formatCurrency(currency, amount, locale)}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={[styles.tile, styles.tiles]}>
                  <Text style={pageStyles.muted}>
                    {t('groups.detail.memberNoSummary')}
                  </Text>
                </View>
              )}
            </View>

            <View style={styles.card}>
              <View style={styles.listHeader}>
                <View style={styles.identityCopy}>
                  <Text style={styles.sectionTitle}>
                    {t(listTitleKeys[scope], { category })}
                  </Text>
                  <Text style={[styles.small, styles.sectionHint]}>
                    {t(listHintKeys[scope])}
                  </Text>
                </View>
                <Text style={styles.count}>
                  {t('groups.detail.memberExpenseCount', {
                    count: expenses.length,
                  })}
                </Text>
              </View>
              <View style={styles.filters}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: paidOnly }}
                  onPress={() => setPaidOnly((current) => !current)}
                  style={[styles.chip, paidOnly ? styles.chipActive : null]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      paidOnly ? styles.chipTextActive : null,
                    ]}
                  >
                    {t('groups.detail.memberPaidOnlyToggle')}
                  </Text>
                </Pressable>
                <View style={styles.dates}>
                  <Input
                    value={startDate}
                    onChangeText={setStartDate}
                    placeholder={t('groups.detail.memberFromDate')}
                    style={styles.dateInput}
                  />
                  <Input
                    value={endDate}
                    onChangeText={setEndDate}
                    placeholder={t('groups.detail.memberToDate')}
                    style={styles.dateInput}
                  />
                </View>
                {paidOnly || startDate || endDate ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setPaidOnly(false);
                      setStartDate('');
                      setEndDate('');
                    }}
                  >
                    <Text style={styles.clear}>
                      {t('groups.detail.memberClearFilters')}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              {expensesQuery.isLoading ? (
                <Spinner color={colors.primary} />
              ) : null}
              {!expensesQuery.isLoading && expenses.length === 0 ? (
                <View style={[styles.tile, styles.empty]}>
                  <Text style={styles.emptyTitle}>
                    {t('groups.detail.memberEmptyTitle')}
                  </Text>
                  <Text style={[styles.small, styles.emptyCopy]}>
                    {t(emptyCopyKeys[scope])}
                  </Text>
                </View>
              ) : null}
              <View style={styles.rows}>
                {expenses.map((expense) => (
                  <MemberExpenseRow
                    key={expense.id}
                    expense={expense}
                    memberId={memberId ?? ''}
                    onOpen={openExpense}
                  />
                ))}
              </View>
              {expensesQuery.isFetchingNextPage ? (
                <Text style={styles.loadingMore}>
                  {t('groups.detail.loadingMore')}
                </Text>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>
    </PageLayout>
  );
}

type Scope =
  | 'paidCategory'
  | 'paidRange'
  | 'paid'
  | 'relatedCategory'
  | 'relatedRange'
  | 'related';

function filterScope(
  paidOnly: boolean,
  categoryName: string | undefined,
  hasRange: boolean,
): Scope {
  const prefix = paidOnly ? 'paid' : 'related';
  if (categoryName) return `${prefix}Category`;
  if (hasRange) return `${prefix}Range`;
  return prefix;
}

const filterCopyKeys: Record<Scope, MessageKey> = {
  paidCategory: 'groups.detail.memberFilterPaidCategoryCopy',
  paidRange: 'groups.detail.memberFilterPaidRangeCopy',
  paid: 'groups.detail.memberFilterPaidCopy',
  relatedCategory: 'groups.detail.memberFilterRelatedCategoryCopy',
  relatedRange: 'groups.detail.memberFilterRelatedRangeCopy',
  related: 'groups.detail.memberFilterRelatedCopy',
};

const listTitleKeys: Record<Scope, MessageKey> = {
  paidCategory: 'groups.detail.memberPaidExpensesInCategory',
  paidRange: 'groups.detail.memberPaidExpenses',
  paid: 'groups.detail.memberPaidExpenses',
  relatedCategory: 'groups.detail.memberCategoryExpenses',
  relatedRange: 'groups.detail.memberRelatedExpenses',
  related: 'groups.detail.memberRelatedExpenses',
};

const listHintKeys: Record<Scope, MessageKey> = {
  paidCategory: 'groups.detail.memberPaidCategoryHint',
  paidRange: 'groups.detail.memberPaidRangeHint',
  paid: 'groups.detail.memberPaidHint',
  relatedCategory: 'groups.detail.memberCategoryHint',
  relatedRange: 'groups.detail.memberRangeHint',
  related: 'groups.detail.memberRelatedHint',
};

const emptyCopyKeys: Record<Scope, MessageKey> = {
  paidCategory: 'groups.detail.memberEmptyPaidCategoryCopy',
  paidRange: 'groups.detail.memberEmptyPaidRangeCopy',
  paid: 'groups.detail.memberEmptyPaidCopy',
  relatedCategory: 'groups.detail.memberEmptyRelatedCategoryCopy',
  relatedRange: 'groups.detail.memberEmptyRelatedRangeCopy',
  related: 'groups.detail.memberEmptyRelatedCopy',
};

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 152 },
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
    padding: 16,
  },
  identity: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  identityCopy: { flex: 1, minWidth: 0 },
  name: { color: colors.heading, fontSize: 16, fontWeight: '600' },
  you: { color: colors.subtle, fontSize: 12, fontWeight: '400' },
  small: { color: colors.muted, fontSize: 12 },
  filterCopy: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    color: colors.muted,
    fontSize: 12,
    marginTop: 16,
    overflow: 'hidden',
    padding: 12,
  },
  warning: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  warningText: { color: '#B45309', fontSize: 14 },
  sectionTitle: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  sectionHint: { marginTop: 4 },
  tiles: { gap: 12, marginTop: 16 },
  tile: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  paidTile: { backgroundColor: '#EEF6FF' },
  tileLabel: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  tileValue: {
    color: colors.heading,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  listHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  count: { color: colors.subtle, fontSize: 12 },
  filters: { gap: 12, marginBottom: 16 },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.card,
    borderColor: '#CBD5E1',
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipActive: { backgroundColor: colors.heading, borderColor: colors.heading },
  chipText: { color: '#475569', fontSize: 12, fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF' },
  dates: { flexDirection: 'row', gap: 8 },
  dateInput: { flex: 1, fontSize: 13 },
  clear: { color: colors.primary, fontSize: 12, fontWeight: '500' },
  empty: { alignItems: 'center', paddingVertical: 24 },
  emptyTitle: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  emptyCopy: { marginTop: 4, textAlign: 'center' },
  rows: { gap: 12 },
  loadingMore: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
});
