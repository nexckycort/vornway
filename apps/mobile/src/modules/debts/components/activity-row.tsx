import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { type Activity, formatDebtAmount } from '../format';
import { debtPalette } from './styles';

export const ActivityRow = memo(function ActivityRow({
  activity,
  currency,
  first,
  onOpen,
}: {
  activity: Activity;
  currency: string;
  first: boolean;
  onOpen: (activity: Activity) => void;
}) {
  const { t } = useI18n();
  const isPayment = activity.kind === 'payment';
  return (
    <Pressable
      onPress={() => onOpen(activity)}
      style={({ pressed }) => [
        styles.row,
        first ? null : styles.divider,
        pressed && styles.pressed,
      ]}
    >
      <View
        style={[styles.glyph, isPayment ? styles.glyphPaid : styles.glyphLoan]}
      >
        <Text style={[styles.glyphText, isPayment ? styles.paid : styles.loan]}>
          {isPayment ? '↓' : '↑'}
        </Text>
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>
          {t(isPayment ? 'debts.paymentReceived' : 'debts.loanMovement')}
        </Text>
        {activity.note ? (
          <Text numberOfLines={1} style={styles.note}>
            {activity.note}
          </Text>
        ) : null}
      </View>
      <Text style={[styles.amount, isPayment && styles.paid]}>
        {isPayment ? '+' : ''}
        {formatDebtAmount(activity.amount, currency)}
      </Text>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingVertical: 12,
  },
  divider: { borderTopColor: debtPalette.hairline, borderTopWidth: 1 },
  pressed: { backgroundColor: 'rgba(0, 0, 0, 0.03)' },
  glyph: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  glyphPaid: { backgroundColor: debtPalette.paidSoft },
  glyphLoan: { backgroundColor: 'rgba(222, 3, 77, 0.08)' },
  glyphText: { fontSize: 16 },
  paid: { color: debtPalette.paid },
  loan: { color: colors.primary },
  copy: { flex: 1, minWidth: 0 },
  label: { color: debtPalette.ink, fontSize: 14, fontWeight: '500' },
  note: { color: debtPalette.faint, fontSize: 12, marginTop: 2 },
  amount: { color: '#000000', fontSize: 14, fontWeight: '600' },
});
