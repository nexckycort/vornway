import {
  Clock03Icon,
  UserGroupIcon,
  Wallet02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import type { HomeDebt, HomeExpense } from '../home.types';
import { homeCardStyles } from './home-card';

export function ExpenseCard({
  item,
  onPress,
}: {
  item: HomeExpense;
  onPress?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        styles.expenseCard,
        pressed && homeCardStyles.pressed,
      ]}
    >
      <View style={[styles.icon, styles.expenseIcon]}>
        <HugeiconsIcon icon={UserGroupIcon} size={20} color={colors.primary} />
      </View>
      <View style={styles.body}>
        <View style={styles.row}>
          <View style={styles.main}>
            <Text numberOfLines={1} style={styles.expenseTitle}>
              {item.description}
            </Text>
            <Text numberOfLines={1} style={styles.expenseMeta}>
              {item.quickSplitName} · {item.paidBy}
            </Text>
            <Text style={styles.expensePeople}>
              {t('groups.reports.peopleCount', {
                count: item.participantCount,
              })}
            </Text>
            <Text
              style={[
                styles.expenseBalance,
                toneStyles[item.balanceTone ?? 'neutral'],
              ]}
            >
              {item.balance}
            </Text>
          </View>
          <View style={styles.trailing}>
            <Text style={styles.expenseAmount}>{item.amount}</Text>
            <View style={styles.dateRow}>
              <HugeiconsIcon icon={Clock03Icon} size={14} color="#6B7280" />
              <Text style={styles.expenseMeta}>{item.createdAtLabel}</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export function DebtCard({
  item,
  onPress,
}: {
  item: HomeDebt;
  onPress?: () => void;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.card,
        styles.debtCard,
        pressed && homeCardStyles.pressed,
      ]}
    >
      <View style={[styles.icon, styles.debtIcon]}>
        <HugeiconsIcon icon={Wallet02Icon} size={20} color="#0F6FDE" />
      </View>
      <View style={styles.body}>
        <View style={styles.row}>
          <View style={styles.main}>
            <Text numberOfLines={1} style={styles.debtTitle}>
              {item.name ?? item.counterpartyName}
            </Text>
            <Text style={styles.debtMeta}>
              {item.counterpartyName} · {item.directionLabel}
            </Text>
          </View>
          <Text style={styles.debtTitle}>{item.remaining}</Text>
        </View>
        <View style={styles.debtFooter}>
          <Text style={styles.status}>{item.statusLabel}</Text>
          <Text style={styles.updated}>
            {t('home.updatedAt', { date: item.updatedAtLabel })}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.04)',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 16,
  },
  expenseCard: {
    alignItems: 'center',
    borderColor: '#E5E7EB',
    paddingHorizontal: 16,
  },
  debtCard: { borderColor: '#F4F4F4', paddingHorizontal: 20 },
  icon: {
    alignItems: 'center',
    borderRadius: radii['2xl'],
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  expenseIcon: { backgroundColor: '#FFF1F5' },
  debtIcon: { backgroundColor: '#EEF6FF' },
  body: { flex: 1, minWidth: 0 },
  row: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  main: { flex: 1, minWidth: 0 },
  trailing: { alignItems: 'flex-end' },
  expenseTitle: { color: '#111827', fontSize: 14, fontWeight: '600' },
  expenseMeta: { color: '#6B7280', fontSize: 12, marginTop: 4 },
  expensePeople: { color: '#9CA3AF', fontSize: 12, marginTop: 4 },
  expenseBalance: { fontSize: 12, fontWeight: '500', marginTop: 4 },
  expenseAmount: { color: '#111827', fontSize: 14, fontWeight: '600' },
  dateRow: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  debtTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  debtMeta: { color: '#4C4C4C', fontSize: 12, lineHeight: 16 },
  debtFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 12,
  },
  status: {
    backgroundColor: colors.secondary,
    borderRadius: radii.full,
    color: '#52525B',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  updated: { color: '#797979', fontSize: 12, lineHeight: 16 },
  positive: { color: '#16803C' },
  negative: { color: '#D92D20' },
  neutral: { color: '#797979' },
});

const toneStyles = {
  positive: styles.positive,
  negative: styles.negative,
  neutral: styles.neutral,
};
