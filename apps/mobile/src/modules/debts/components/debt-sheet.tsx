import { useRouter } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import {
  type Activity,
  type Debt,
  dateLabel,
  formatDebtAmount,
  today,
} from '../format';
import { useDebtMutations } from '../use-debt-mutations';
import { DebtForm, MovementForm } from './debt-sheet-forms';
import { debtFormStyles, debtPalette } from './styles';

export type DebtSheetState =
  | { mode: 'menu' | 'payment' | 'loan' | 'edit-debt' }
  | { mode: 'activity' | 'edit-activity'; activity: Activity };

export function DebtSheet({
  debt,
  sheet,
  onChange,
}: {
  debt: Debt;
  sheet: DebtSheetState | null;
  onChange: (sheet: DebtSheetState | null) => void;
}) {
  const router = useRouter();
  const { t } = useI18n();
  const mutations = useDebtMutations(debt.id);
  const close = () => onChange(null);
  const fail = (title: string) => Alert.alert(title, t('debts.tryAgain'));

  const markPaid = () =>
    Alert.alert(t('debts.markPaidTitle'), t('debts.markPaidConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('debts.markPaidAction'),
        onPress: () =>
          mutations.payment.mutate(
            { amount: String(debt.remainingAmount), date: today(), note: '' },
            {
              onSuccess: close,
              onError: () => fail(t('debts.markPaidFailed')),
            },
          ),
      },
    ]);
  const removeDebt = () =>
    Alert.alert(t('debts.deleteDebtTitle'), t('debts.deleteDebtConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () =>
          mutations.remove.mutate(undefined, {
            onSuccess: () => router.replace('/debts' as never),
            onError: () => fail(t('debts.deleteFailed')),
          }),
      },
    ]);
  const removeActivity = (activity: Activity) =>
    Alert.alert(
      t('debts.deleteMovementTitle'),
      t('debts.deleteMovementConfirmShort'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () =>
            mutations.deleteActivity.mutate(activity, { onSuccess: close }),
        },
      ],
    );

  return (
    <Drawer
      open={sheet !== null}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DrawerContent style={styles.drawer}>
        <DrawerHeader>
          <DrawerTitle>{sheet ? sheetTitle(sheet, debt, t) : ''}</DrawerTitle>
        </DrawerHeader>
        {sheet?.mode === 'menu' ? (
          <View style={styles.menu}>
            <MenuButton
              label={t('debts.edit')}
              onPress={() => onChange({ mode: 'edit-debt' })}
            />
            {debt.status === 'paid' ? null : (
              <MenuButton
                label={t('debts.markPaid')}
                disabled={mutations.payment.isPending}
                onPress={markPaid}
              />
            )}
            <MenuButton
              label={t('debts.delete')}
              tone="danger"
              disabled={mutations.remove.isPending}
              onPress={removeDebt}
            />
          </View>
        ) : null}
        {sheet?.mode === 'activity' ? (
          <View>
            <Text style={styles.activityAmount}>
              {formatDebtAmount(sheet.activity.amount, debt.currency)}
            </Text>
            <Text style={styles.activityDate}>
              {dateLabel(sheet.activity.date)}
            </Text>
            {sheet.activity.note ? (
              <Text style={styles.activityNote}>{sheet.activity.note}</Text>
            ) : null}
            <View style={styles.activityActions}>
              <Button
                style={styles.half}
                onPress={() =>
                  onChange({ mode: 'edit-activity', activity: sheet.activity })
                }
              >
                <Text style={debtFormStyles.submitText}>{t('debts.edit')}</Text>
              </Button>
              <Button
                variant="outline"
                style={styles.half}
                disabled={mutations.deleteActivity.isPending}
                onPress={() => removeActivity(sheet.activity)}
              >
                <Text style={styles.dangerText}>{t('common.delete')}</Text>
              </Button>
            </View>
          </View>
        ) : null}
        {sheet?.mode === 'payment' ? (
          <MovementForm
            kind="payment"
            submitLabel={t('debts.registerPayment')}
            pending={mutations.payment.isPending}
            onSubmit={(input) =>
              mutations.payment.mutate(input, {
                onSuccess: close,
                onError: () => fail(t('debts.paymentFailed')),
              })
            }
          />
        ) : null}
        {sheet?.mode === 'loan' ? (
          <MovementForm
            kind="loan"
            submitLabel={t('debts.saveAmount')}
            pending={mutations.loan.isPending}
            onSubmit={(input) =>
              mutations.loan.mutate(input, {
                onSuccess: close,
                onError: () => fail(t('debts.amountFailed')),
              })
            }
          />
        ) : null}
        {sheet?.mode === 'edit-activity' ? (
          <MovementForm
            kind={sheet.activity.kind}
            initial={sheet.activity}
            submitLabel={t('debts.saveAmountChanges')}
            pending={mutations.updateActivity.isPending}
            onSubmit={(input) =>
              mutations.updateActivity.mutate(
                { ...input, activity: sheet.activity },
                { onSuccess: close },
              )
            }
          />
        ) : null}
        {sheet?.mode === 'edit-debt' ? (
          <DebtForm
            debt={debt}
            pending={mutations.update.isPending}
            onSubmit={(input) =>
              mutations.update.mutate(input, { onSuccess: close })
            }
          />
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}

function MenuButton({
  label,
  tone = 'default',
  disabled,
  onPress,
}: {
  label: string;
  tone?: 'default' | 'danger';
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Button
      variant="outline"
      style={styles.menuButton}
      disabled={disabled}
      onPress={onPress}
    >
      <Text style={tone === 'danger' ? styles.dangerText : styles.menuText}>
        {label}
      </Text>
    </Button>
  );
}

function sheetTitle(
  sheet: DebtSheetState,
  debt: Debt,
  t: ReturnType<typeof useI18n>['t'],
) {
  switch (sheet.mode) {
    case 'menu':
      return debt.name;
    case 'activity':
      return t(
        sheet.activity.kind === 'payment'
          ? 'debts.paymentReceived'
          : 'debts.loanMovement',
      );
    case 'payment':
      return t('debts.registerPayment');
    case 'loan':
      return t('debts.addAmountTitle');
    case 'edit-debt':
      return t('debts.edit');
    case 'edit-activity':
      return t('debts.editMovement');
  }
}

const styles = StyleSheet.create({
  drawer: { backgroundColor: debtPalette.page },
  menu: { gap: 8 },
  menuButton: {
    borderRadius: radii['2xl'],
    justifyContent: 'flex-start',
    minHeight: 48,
  },
  menuText: { color: debtPalette.ink, fontSize: 14, fontWeight: '500' },
  dangerText: { color: debtPalette.danger, fontSize: 14, fontWeight: '500' },
  activityAmount: { color: debtPalette.ink, fontSize: 30, fontWeight: '600' },
  activityDate: { color: debtPalette.muted, fontSize: 14, marginTop: 8 },
  activityNote: {
    backgroundColor: colors.card,
    borderRadius: radii['2xl'],
    color: 'rgba(0, 0, 0, 0.6)',
    fontSize: 14,
    marginTop: 16,
    overflow: 'hidden',
    padding: 12,
  },
  activityActions: { flexDirection: 'row', gap: 8, marginTop: 20 },
  half: { borderRadius: radii['2xl'], flex: 1 },
});
