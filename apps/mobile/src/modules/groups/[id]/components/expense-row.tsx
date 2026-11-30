import {
  ArrowDownLeft01Icon,
  Clock03Icon,
  PinIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { CategoryIcon } from './category-icon';
import { formatShortDate, getExpenseEmoji } from './group-format';

type ExpenseListItem = ApiSuccess<'groups', 'listExpenses'>['data'][number];

export type TimelineExpense = Pick<
  ExpenseListItem,
  'id' | 'description' | 'amount' | 'currency'
> &
  Partial<ExpenseListItem>;

const tones = {
  settlement: { backgroundColor: '#ECFDF5', color: '#047857' },
  composite: { backgroundColor: '#EFF6FF', color: '#1D4ED8' },
  default: { backgroundColor: '#F0FDFA', color: '#0F766E' },
};

export const ExpenseRow = memo(function ExpenseRow({
  expense,
  isPinned,
  onOpen,
  onOpenOptions,
}: {
  expense: TimelineExpense;
  isPinned: boolean;
  onOpen: (expenseId: string) => void;
  onOpenOptions: (expense: TimelineExpense) => void;
}) {
  const { locale, t } = useI18n();
  const isSettlement = expense.isSettlement === true;
  const tone = isSettlement
    ? tones.settlement
    : expense.expenseType === 'composite'
      ? tones.composite
      : tones.default;
  const balance =
    !isSettlement && typeof expense.currentUserBalance === 'number'
      ? expense.currentUserBalance
      : 0;
  const amount = formatCurrency(expense.currency, expense.amount, locale);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onOpen(expense.id)}
      onLongPress={() => onOpenOptions(expense)}
      style={[styles.card, isSettlement ? styles.settlementCard : null]}
    >
      {isSettlement ? <View style={styles.settlementBar} /> : null}
      <View style={styles.row}>
        <View
          style={[
            styles.iconTile,
            isSettlement ? styles.settlementTile : null,
            { backgroundColor: tone.backgroundColor },
          ]}
        >
          {isSettlement ? (
            <HugeiconsIcon
              icon={ArrowDownLeft01Icon}
              size={18}
              color={tone.color}
            />
          ) : (
            <CategoryIcon
              icon={expense.category?.icon}
              color={tone.color}
              fallback={
                <Text style={styles.emoji}>{getExpenseEmoji(expense)}</Text>
              }
            />
          )}
        </View>
        {isSettlement ? (
          <View style={styles.settlementCopy}>
            <Text numberOfLines={1} style={styles.settlementLabel}>
              {expense.description.replace(/^Liquidación:\s*/i, '')}
            </Text>
            <Text style={styles.amount}>{amount}</Text>
          </View>
        ) : (
          <View style={[styles.copy, isPinned ? styles.pinnedCopy : null]}>
            <View style={styles.main}>
              <Text numberOfLines={1} style={styles.description}>
                {expense.description}
              </Text>
              <Text numberOfLines={1} style={styles.meta}>
                {expense.isPersonal
                  ? formatShortDate(expense.date ?? '', locale)
                  : paidByLine(expense, t)}
              </Text>
            </View>
            <View style={styles.amounts}>
              <Text numberOfLines={1} style={styles.amount}>
                {amount}
              </Text>
              {Math.abs(balance) >= 0.01 ? (
                <Text style={balance > 0 ? styles.owed : styles.owing}>
                  {t(
                    balance > 0
                      ? 'groups.detail.theyOwe'
                      : 'groups.detail.youOwe',
                    {
                      amount: formatCurrency(
                        expense.currency,
                        Math.abs(balance),
                        locale,
                      ),
                    },
                  )}
                </Text>
              ) : null}
            </View>
          </View>
        )}
      </View>
      {isPinned ? (
        <View style={styles.pin}>
          <HugeiconsIcon icon={PinIcon} size={16} color="#F59E0B" />
        </View>
      ) : null}
    </Pressable>
  );
});

export function PendingExpenseRow({
  description,
  amount,
}: {
  description: string;
  amount: string;
}) {
  const { t } = useI18n();

  return (
    <View style={[styles.card, styles.pendingCard]}>
      <View style={styles.row}>
        <View style={[styles.iconTile, styles.pendingTile]}>
          <Text style={styles.emoji}>💸</Text>
        </View>
        <View style={styles.copy}>
          <Text numberOfLines={1} style={[styles.description, styles.main]}>
            {description}
          </Text>
          <Text numberOfLines={1} style={styles.amount}>
            {amount}
          </Text>
        </View>
      </View>
      <View style={styles.pendingBadge}>
        <HugeiconsIcon icon={Clock03Icon} size={12} color="#B45309" />
        <Text style={styles.pendingText}>
          {t('groups.detail.pendingBadge')}
        </Text>
      </View>
    </View>
  );
}

function paidByLine(
  expense: TimelineExpense,
  t: ReturnType<typeof useI18n>['t'],
) {
  const payers =
    expense.paidByMembers && expense.paidByMembers.length > 0
      ? expense.paidByMembers.map((payer) => payer.name)
      : [expense.paidBy?.name ?? ''];
  const names =
    payers.length === 1
      ? payers[0]
      : `${payers.slice(0, 2).join(', ')}${payers.length > 2 ? ` · +${payers.length - 2}` : ''}`;
  const count = expense.participantCount ?? 0;
  const people =
    count === 0
      ? ''
      : ` · ${t(count === 1 ? 'groups.detail.personCount' : 'groups.detail.peopleCount', { count })}`;
  return `${t('groups.detail.paidBy', { names })}${people}`;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.04)',
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  settlementCard: {
    backgroundColor: '#ECFDF5',
    borderColor: '#D1FAE5',
    paddingVertical: 6,
  },
  pendingCard: { backgroundColor: '#FFFBEB', borderColor: '#FEF3C7' },
  settlementBar: {
    backgroundColor: '#059669',
    borderBottomRightRadius: 999,
    borderTopRightRadius: 999,
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
    width: 12,
  },
  row: { alignItems: 'center', flexDirection: 'row', gap: 14 },
  iconTile: {
    alignItems: 'center',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  pendingTile: { backgroundColor: tones.default.backgroundColor },
  settlementTile: { borderRadius: 20, height: 40, width: 40 },
  emoji: { fontSize: 20, lineHeight: 26 },
  copy: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  pinnedCopy: { paddingRight: 24 },
  main: { flex: 1, minWidth: 0 },
  description: { color: '#202124', fontSize: 14, fontWeight: '600' },
  meta: { color: '#555555', fontSize: 12, lineHeight: 20, marginTop: 2 },
  amounts: { alignItems: 'flex-end', flexShrink: 0 },
  amount: { color: '#202124', fontSize: 14, fontWeight: '600' },
  owed: { color: '#0D9488', fontSize: 12, fontWeight: '500', marginTop: 2 },
  owing: { color: '#EF4444', fontSize: 12, fontWeight: '500', marginTop: 2 },
  settlementCopy: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    minWidth: 0,
  },
  settlementLabel: {
    color: '#202124',
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  pin: {
    bottom: 0,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    top: 0,
  },
  pendingBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 4,
    marginTop: 6,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  pendingText: { color: '#B45309', fontSize: 14, fontWeight: '600' },
});
