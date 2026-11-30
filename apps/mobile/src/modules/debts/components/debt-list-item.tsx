import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii, shadows } from '@/theme';
import { type Debt, debtProgress, formatDebtAmount } from '../format';
import { debtPalette } from './styles';

export const DebtListItem = memo(function DebtListItem({
  debt,
  onOpen,
}: {
  debt: Debt;
  onOpen: (id: string) => void;
}) {
  const { t } = useI18n();
  const progress = debtProgress(debt);
  const last = lastActivity(debt);
  return (
    <Pressable
      onPress={() => onOpen(debt.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.top}>
        <View style={styles.names}>
          <Text numberOfLines={1} style={styles.person}>
            {debt.counterpartyName}
          </Text>
          <Text numberOfLines={1} style={styles.name}>
            {debt.name}
          </Text>
        </View>
        <View style={styles.amountColumn}>
          <Text style={styles.amount}>
            {formatDebtAmount(debt.remainingAmount, debt.currency, 0)}
          </Text>
          <DebtStatus status={debt.status} />
        </View>
      </View>
      <View style={styles.track}>
        <View style={[styles.bar, { width: `${progress}%` }]} />
      </View>
      <View style={styles.footer}>
        <Text style={styles.meta}>
          {Math.round(progress)}% {t('debts.paid').toLowerCase()}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, styles.lastActivity]}>
          {last
            ? `${t(last.kind === 'payment' ? 'debts.paymentShort' : 'debts.loanShort')} · ${formatDebtAmount(last.amount, debt.currency, 0)} · ${last.date.toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`
            : t('debts.noActivity')}
        </Text>
      </View>
    </Pressable>
  );
});

function DebtStatus({ status }: { status: Debt['status'] }) {
  const { t } = useI18n();
  const known = status === 'unknown' ? 'active' : status;
  return (
    <Text style={[styles.status, statusStyles[known]]}>
      {t(`debts.${known}`)}
    </Text>
  );
}

function lastActivity(debt: Debt) {
  const payment = debt.payments
    .slice()
    .sort((a, b) => b.paidAt.getTime() - a.paidAt.getTime())[0];
  const loan = debt.amounts
    .slice()
    .sort((a, b) => b.loanDate.getTime() - a.loanDate.getTime())[0];
  if (payment && (!loan || payment.paidAt > loan.loanDate))
    return { kind: 'payment', amount: payment.amount, date: payment.paidAt };
  if (loan) return { kind: 'loan', amount: loan.amount, date: loan.loanDate };
  return null;
}

const styles = StyleSheet.create({
  card: {
    ...shadows.card,
    backgroundColor: colors.card,
    borderRadius: radii['2xl'],
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pressed: { transform: [{ scale: 0.99 }] },
  top: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  names: { flex: 1, minWidth: 0 },
  person: { color: debtPalette.ink, fontSize: 16, fontWeight: '600' },
  name: { color: debtPalette.faint, fontSize: 12, marginTop: 2 },
  amountColumn: { alignItems: 'flex-end', flexShrink: 0 },
  amount: { color: debtPalette.ink, fontSize: 16, fontWeight: '600' },
  status: { fontSize: 10, fontWeight: '500', marginTop: 4 },
  track: {
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
    borderRadius: radii.full,
    height: 6,
    marginTop: 12,
    overflow: 'hidden',
  },
  bar: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: '100%',
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 8,
  },
  meta: { color: debtPalette.faint, fontSize: 11 },
  lastActivity: { flexShrink: 1 },
});

const statusStyles = StyleSheet.create({
  active: { color: 'rgba(0, 0, 0, 0.4)' },
  paid: { color: debtPalette.paid },
  overdue: { color: debtPalette.overdue },
});
