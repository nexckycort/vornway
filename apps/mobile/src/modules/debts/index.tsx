import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors, radii, shadows } from '@/theme';
import { CreateDebtDrawer } from './components/create-debt-drawer';
import { DebtListItem } from './components/debt-list-item';
import { DebtPage } from './components/debt-page';
import { debtPalette } from './components/styles';
import { formatDebtAmount } from './format';

type DebtFilter = 'active' | 'all' | 'paid';

const filterLabels = {
  active: 'debts.filterActive',
  all: 'debts.filterAll',
  paid: 'debts.filterPaid',
} as const;

export default function DebtsScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<DebtFilter>('active');
  const debtsQuery = useQuery(
    api.debts.list.queryOptions({ query: { status: 'all' } }),
  );
  const debts = debtsQuery.data ?? [];
  const visibleDebts = debts.filter((item) =>
    filter === 'all'
      ? true
      : filter === 'paid'
        ? item.status === 'paid'
        : item.status !== 'paid',
  );
  const receivable = debts
    .filter((item) => item.direction === 'lent' && item.status !== 'paid')
    .reduce((total, item) => total + item.remainingAmount, 0);
  const activeCount = debts.filter((item) => item.status !== 'paid').length;
  const openDebt = (id: string) => router.push(`/debts/${id}` as never);
  return (
    <DebtPage>
      <PageHeader
        title={t('debts.title')}
        onBack={() =>
          router.canGoBack()
            ? router.back()
            : router.replace('/(tabs)' as never)
        }
        action={
          <Button
            size="icon"
            accessibilityLabel={t('debts.create')}
            onPress={() => setOpen(true)}
          >
            <HugeiconsIcon
              icon={Add01Icon}
              size={20}
              color={colors.primaryForeground}
            />
          </Button>
        }
      />
      <FlatList
        data={debtsQuery.isLoading || debtsQuery.isError ? [] : visibleDebts}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={Separator}
        renderItem={({ item }) => (
          <DebtListItem debt={item} onOpen={openDebt} />
        )}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.summary}>
              <Text style={styles.summaryLabel}>{t('debts.receivable')}</Text>
              <Text style={styles.summaryAmount}>
                {formatDebtAmount(receivable, 'COP', 0)}
              </Text>
              <Text style={styles.summaryCopy}>
                {activeCount} {t('debts.activeDebts')}
              </Text>
            </View>
            <View style={styles.filters}>
              {(['active', 'all', 'paid'] as const).map((value) => (
                <Pressable
                  key={value}
                  onPress={() => setFilter(value)}
                  style={[styles.chip, filter === value && styles.chipActive]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      filter === value && styles.chipTextActive,
                    ]}
                  >
                    {t(filterLabels[value])}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          debtsQuery.isLoading ? (
            <Text style={styles.loading}>{t('common.loading')}</Text>
          ) : debtsQuery.isError ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>{t('debts.loadError')}</Text>
              <Button
                variant="outline"
                size="sm"
                onPress={() => void debtsQuery.refetch()}
              >
                <Text style={styles.retryText}>{t('common.retry')}</Text>
              </Button>
            </View>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>{t('debts.empty')}</Text>
            </View>
          )
        }
      />
      <CreateDebtDrawer open={open} onOpenChange={setOpen} />
    </DebtPage>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

const styles = StyleSheet.create({
  content: { paddingBottom: 152, paddingHorizontal: 16 },
  listHeader: { marginBottom: 16 },
  summary: {
    ...shadows.card,
    backgroundColor: colors.card,
    borderRadius: radii['3xl'],
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  summaryLabel: {
    color: debtPalette.faint,
    fontSize: 12,
    fontWeight: '500',
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  summaryAmount: {
    color: debtPalette.ink,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginTop: 4,
  },
  summaryCopy: { color: debtPalette.muted, fontSize: 14, marginTop: 4 },
  filters: { flexDirection: 'row', gap: 8, marginTop: 20 },
  chip: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.full,
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  chipActive: { backgroundColor: debtPalette.ink },
  chipText: {
    color: 'rgba(0, 0, 0, 0.55)',
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextActive: { color: colors.primaryForeground },
  separator: { height: 8 },
  loading: { color: debtPalette.faint, fontSize: 14, paddingVertical: 32 },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii['3xl'],
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  emptyText: { color: debtPalette.faint, fontSize: 14, textAlign: 'center' },
  retryText: { color: debtPalette.ink, fontSize: 14, fontWeight: '600' },
});
