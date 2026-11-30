import { ReceiptTextIcon, UserGroupIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { formatMoney, toInitials } from './format';

export type FriendExpense = ApiSuccess<
  'quickSplits',
  'listExpenses'
>['data'][number];

export function ExpenseCard({
  expense,
  isPaidByCurrentUser,
  onPress,
}: {
  expense: FriendExpense;
  isPaidByCurrentUser: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const balance = expense.currentUserBalance;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <HugeiconsIcon icon={ReceiptTextIcon} size={20} color="#4C4C4C" />
      </View>
      <View style={styles.main}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.title}>
            {expense.description}
          </Text>
          <View style={styles.participants}>
            {expense.participants.slice(0, 3).map((participant) => (
              <View key={participant.id} style={styles.participant}>
                <Text style={styles.participantText}>
                  {toInitials(participant.name).slice(0, 1)}
                </Text>
              </View>
            ))}
          </View>
        </View>
        <Text numberOfLines={1} style={styles.meta}>
          {t('friendsExpenses.paidBy')}{' '}
          {isPaidByCurrentUser ? t('friendsExpenses.you') : expense.paidBy.name}
        </Text>
      </View>
      <View style={styles.trailing}>
        <Text style={styles.amount}>
          {formatMoney(expense.amount, expense.currency)}
        </Text>
        <Text
          style={[
            styles.balance,
            balance > 0
              ? styles.positive
              : balance < 0
                ? styles.negative
                : styles.neutral,
          ]}
        >
          {balance > 0
            ? `${t('friendsExpenses.owed')} ${formatMoney(balance, expense.currency)}`
            : balance < 0
              ? `${t('friendsExpenses.owe')} ${formatMoney(Math.abs(balance), expense.currency)}`
              : t('friendsExpenses.settled')}
        </Text>
      </View>
    </Pressable>
  );
}

export function ExpenseCardSkeleton() {
  return (
    <View style={[styles.card, styles.skeletonCard]}>
      <Skeleton style={styles.skeletonIcon} />
      <View style={styles.skeletonMain}>
        <Skeleton style={styles.skeletonTitle} />
        <Skeleton style={styles.skeletonMeta} />
      </View>
      <View style={styles.skeletonTrailing}>
        <Skeleton style={styles.skeletonAmount} />
        <Skeleton style={styles.skeletonBalance} />
      </View>
    </View>
  );
}

export function ExpensesEmptyState({
  message,
  children,
}: {
  message: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <HugeiconsIcon icon={UserGroupIcon} size={24} color="#A3A3A3" />
      <Text style={styles.emptyText}>{message}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    boxShadow: '0 1px 1px rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#EBEBEB',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    minHeight: 66,
    padding: 12,
  },
  pressed: { transform: [{ translateY: 1 }] },
  icon: {
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
    borderRadius: radii.full,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  main: { flex: 1, minWidth: 0 },
  titleRow: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  title: {
    color: '#1E1E1E',
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
  },
  participants: { flexDirection: 'row' },
  participant: {
    alignItems: 'center',
    backgroundColor: '#F4B7CA',
    borderColor: colors.card,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 16,
    justifyContent: 'center',
    marginRight: -4,
    width: 16,
  },
  participantText: { color: '#7A1737', fontSize: 8, fontWeight: '600' },
  meta: { color: '#797979', fontSize: 12, lineHeight: 16, marginTop: 4 },
  trailing: { alignItems: 'flex-end' },
  amount: { color: '#1E1E1E', fontSize: 16, fontWeight: '500', lineHeight: 20 },
  balance: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  positive: { color: '#16803C' },
  negative: { color: '#D92D20' },
  neutral: { color: '#797979' },
  skeletonCard: { boxShadow: 'none', height: 66 },
  skeletonIcon: { borderRadius: radii.full, height: 40, width: 40 },
  skeletonMain: { flex: 1, gap: 8 },
  skeletonTitle: { height: 16, width: '66%' },
  skeletonMeta: { height: 12, minHeight: 12, width: '33%' },
  skeletonTrailing: { alignItems: 'flex-end', gap: 8 },
  skeletonAmount: { height: 16, width: 80 },
  skeletonBalance: { height: 12, minHeight: 12, width: 96 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D9D9D9',
    borderRadius: radii['2xl'],
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  emptyText: { color: '#626262', fontSize: 14, textAlign: 'center' },
});
