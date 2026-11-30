import { StyleSheet, TextInput, View } from 'react-native';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import { AvatarPicker } from '../../../components/avatar-picker';
import { SubmitButton } from '../../../components/page';

type Participant = { id: string; name: string; image: string | null };

export function SettleDrawer({
  open,
  onOpenChange,
  participants,
  fromId,
  onFromChange,
  toId,
  onToChange,
  amount,
  onAmountChange,
  pending,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participants: readonly Participant[];
  fromId: string;
  onFromChange: (id: string) => void;
  toId: string;
  onToChange: (id: string) => void;
  amount: string;
  onAmountChange: (value: string) => void;
  pending: boolean;
  onSubmit: () => void;
}) {
  const { t } = useI18n();
  const people = participants.map((participant) => ({
    id: participant.id,
    name: participant.name,
    image: participant.image,
    label: participant.name,
  }));
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('quickSplit.settleExpenseTitle')}</DrawerTitle>
          <DrawerDescription>
            {t('quickSplit.settleExpenseCopy')}
          </DrawerDescription>
        </DrawerHeader>
        <View style={styles.body}>
          <AvatarPicker
            title={t('quickSplit.settleFromLabel')}
            people={people}
            selectedIds={[fromId]}
            onPress={onFromChange}
          />
          <AvatarPicker
            title={t('quickSplit.settleToLabel')}
            people={people}
            selectedIds={[toId]}
            onPress={onToChange}
          />
          <TextInput
            accessibilityLabel={t('quickSplit.settleAmountLabel')}
            value={amount}
            onChangeText={onAmountChange}
            keyboardType="decimal-pad"
            placeholder={t('quickSplit.settleAmountLabel')}
            placeholderTextColor={colors.subtle}
            style={styles.amount}
          />
        </View>
        <DrawerFooter>
          <SubmitButton
            disabled={pending}
            label={
              pending
                ? t('quickSplit.settleExpensePending')
                : t('quickSplit.settleExpense')
            }
            onPress={onSubmit}
          />
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  body: { gap: 20 },
  amount: {
    backgroundColor: colors.card,
    borderColor: '#EDEDED',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    color: '#202124',
    fontFamily: fonts.medium,
    fontSize: 28,
    paddingHorizontal: 16,
    paddingVertical: 12,
    textAlign: 'right',
  },
});
