import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

export function CategorySummary({
  name,
  color,
  currency,
  amount,
  expenseCount,
  percentage,
}: {
  name: string;
  color: string;
  currency: string;
  amount: number;
  expenseCount: number;
  percentage: number;
}) {
  const { t, locale } = useI18n();
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.icon, { backgroundColor: `${color}24` }]}>
          <Text style={styles.emoji}>🏷️</Text>
        </View>
        <View style={styles.titles}>
          <Text numberOfLines={1} style={styles.name}>
            {name}
          </Text>
          <Text style={styles.muted}>
            {t('groups.reports.categoryExpensesCount', { count: expenseCount })}
          </Text>
        </View>
      </View>
      <Text style={styles.amount}>
        {formatCurrency(currency, amount, locale)}
      </Text>
      <Text style={styles.muted}>
        {t('groups.reports.categoryShareOfGroup', {
          percent: `${percentage.toFixed(percentage >= 10 ? 0 : 1)}%`,
        })}
      </Text>
      <View style={styles.track}>
        <View
          style={[
            styles.bar,
            { backgroundColor: color, width: `${Math.min(percentage, 100)}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.dark,
    borderRadius: 28,
    boxShadow: '0 18px 44px rgba(15, 23, 42, 0.18)',
    padding: 20,
  },
  header: { alignItems: 'flex-start', flexDirection: 'row', gap: 12 },
  icon: {
    alignItems: 'center',
    borderRadius: 18,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  emoji: { fontSize: 20 },
  titles: { flex: 1, minWidth: 0 },
  name: { color: colors.primaryForeground, fontSize: 18, fontWeight: '600' },
  muted: { color: 'rgba(255, 255, 255, 0.65)', fontSize: 14, marginTop: 4 },
  amount: {
    color: colors.primaryForeground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginTop: 20,
  },
  track: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 999,
    height: 10,
    marginTop: 16,
    overflow: 'hidden',
  },
  bar: { borderRadius: 999, height: 10 },
});
