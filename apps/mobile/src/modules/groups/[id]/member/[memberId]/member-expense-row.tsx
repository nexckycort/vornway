import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { CategoryIcon } from '../../components/category-icon';
import {
  formatShortDate,
  getExpenseEmoji,
} from '../../components/group-format';

type Expense = ApiSuccess<'groups', 'listMemberExpenses'>['data'][number];

export const MemberExpenseRow = memo(function MemberExpenseRow({
  expense,
  memberId,
  onOpen,
}: {
  expense: Expense;
  memberId: string;
  onOpen: (expenseId: string) => void;
}) {
  const { locale, t } = useI18n();
  const paidAmount =
    expense.paidByMembers.find((payer) => payer.memberId === memberId)
      ?.amount ?? (expense.paidBy.id === memberId ? expense.amount : 0);
  const shareAmount =
    expense.participants.find(
      (participant) => participant.memberId === memberId,
    )?.share ?? 0;
  const details = [
    formatShortDate(expense.date, locale),
    paidAmount > 0
      ? t('groups.detail.memberPaidAmount', {
          amount: formatCurrency(expense.currency, paidAmount, locale),
        })
      : null,
    shareAmount > 0
      ? t('groups.detail.memberShareAmount', {
          amount: formatCurrency(expense.currency, shareAmount, locale),
        })
      : null,
  ].filter(Boolean);
  const tint = expense.category?.color ?? '#0F766E';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onOpen(expense.id)}
      style={styles.row}
    >
      <View
        style={[
          styles.tile,
          {
            backgroundColor: expense.category?.color
              ? `${expense.category.color}20`
              : '#F0FDFA',
          },
        ]}
      >
        {expense.category ? (
          <CategoryIcon icon={expense.category.icon} color={tint} />
        ) : (
          <Text style={styles.emoji}>{getExpenseEmoji(expense)}</Text>
        )}
      </View>
      <View style={styles.copy}>
        <View style={styles.titleRow}>
          <Text numberOfLines={1} style={styles.description}>
            {expense.description}
          </Text>
          {expense.isSettlement ? (
            <Text style={styles.settlement}>
              {t('groups.detail.settlement')}
            </Text>
          ) : null}
        </View>
        <Text numberOfLines={1} style={styles.meta}>
          {details.join(' · ')}
        </Text>
      </View>
      <View style={styles.trailing}>
        <Text style={styles.amount}>
          {formatCurrency(expense.currency, expense.amount, locale)}
        </Text>
        <HugeiconsIcon
          icon={ChevronRightIcon}
          size={16}
          color={colors.subtle}
        />
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  tile: {
    alignItems: 'center',
    borderRadius: 18,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  emoji: { fontSize: 16 },
  copy: { flex: 1, minWidth: 0 },
  titleRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  description: {
    color: colors.heading,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  settlement: {
    backgroundColor: '#ECFDF5',
    borderRadius: 999,
    color: '#047857',
    fontSize: 10,
    fontWeight: '500',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  trailing: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  amount: { color: colors.heading, fontSize: 14, fontWeight: '600' },
});
