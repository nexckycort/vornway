import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ReportCard } from '../../components/report-card';

export type CategoryHistoryExpense = {
  id: string;
  description: string;
  amount: number;
  currency: string;
  date: string;
  paidBy: { name: string };
};

export function CategoryHistory({
  expenses,
  expenseCount,
  color,
  isLoading,
  onOpenExpense,
}: {
  expenses: CategoryHistoryExpense[];
  expenseCount: number;
  color: string;
  isLoading: boolean;
  onOpenExpense: (expenseId: string) => void;
}) {
  const { t, locale } = useI18n();
  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-CO', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    [locale],
  );
  return (
    <ReportCard style={styles.card}>
      <View>
        <Text style={styles.title}>{t('groups.reports.categoryHistory')}</Text>
        <Text style={styles.copy}>
          {t('groups.reports.categoryExpensesCount', { count: expenseCount })}
        </Text>
      </View>
      {isLoading ? (
        <Spinner color={colors.primary} />
      ) : expenses.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Text style={styles.emptyEmoji}>💸</Text>
          </View>
          <Text style={styles.emptyTitle}>
            {t('groups.reports.categoryNoExpensesTitle')}
          </Text>
          <Text style={styles.emptyCopy}>
            {t('groups.reports.categoryNoExpensesCopy')}
          </Text>
        </View>
      ) : (
        expenses.map((expense) => (
          <Pressable
            key={expense.id}
            accessibilityRole="button"
            onPress={() => onOpenExpense(expense.id)}
            style={({ pressed }) => [styles.item, pressed && styles.pressed]}
          >
            <View style={[styles.itemIcon, { backgroundColor: `${color}1f` }]}>
              <View style={[styles.dot, { backgroundColor: color }]} />
            </View>
            <View style={styles.itemBody}>
              <Text numberOfLines={1} style={styles.itemTitle}>
                {expense.description}
              </Text>
              <Text numberOfLines={1} style={styles.itemMeta}>
                {expense.paidBy.name}
              </Text>
            </View>
            <View style={styles.itemEnd}>
              <Text style={styles.itemTitle}>
                {formatCurrency(expense.currency, expense.amount, locale)}
              </Text>
              <View style={styles.itemDate}>
                <Text style={styles.itemDateText}>
                  {dateFormatter.format(new Date(expense.date))}
                </Text>
                <HugeiconsIcon
                  icon={ChevronRightIcon}
                  size={14}
                  color={colors.subtle}
                />
              </View>
            </View>
          </Pressable>
        ))
      )}
    </ReportCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  title: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  copy: { color: colors.muted, fontSize: 12, marginTop: 4 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderStyle: 'dashed',
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 48,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    marginBottom: 12,
    width: 48,
  },
  emptyEmoji: { fontSize: 20 },
  emptyTitle: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  item: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.8 },
  itemIcon: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  dot: { borderRadius: 6, height: 12, width: 12 },
  itemBody: { flex: 1, minWidth: 0 },
  itemTitle: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  itemMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  itemEnd: { alignItems: 'flex-end' },
  itemDate: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 4,
  },
  itemDateText: { color: colors.subtle, fontSize: 12 },
});
