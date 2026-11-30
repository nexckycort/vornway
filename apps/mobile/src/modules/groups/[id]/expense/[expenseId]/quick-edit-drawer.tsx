import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

const CURRENCIES = ['COP', 'EUR', 'USD', 'GBP', 'MXN', 'BRL'] as const;

export function QuickEditDrawer({
  open,
  onOpenChange,
  description,
  onDescriptionChange,
  amount,
  onAmountChange,
  currency,
  onCurrencyChange,
  pending,
  onSave,
  onEditFull,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  description: string;
  onDescriptionChange: (value: string) => void;
  amount: string;
  onAmountChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  pending: boolean;
  onSave: () => void;
  onEditFull: () => void;
}) {
  const { t } = useI18n();
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('groups.expense.quickEdit')}</DrawerTitle>
        </DrawerHeader>
        <View style={styles.body}>
          <Text style={styles.label}>
            {t('groups.expense.descriptionLabel')}
          </Text>
          <Input value={description} onChangeText={onDescriptionChange} />
          <Text style={styles.label}>{t('groups.expense.amount')}</Text>
          <Input
            value={amount}
            onChangeText={onAmountChange}
            keyboardType="decimal-pad"
          />
          <Text style={styles.label}>{t('groups.expense.currencyTitle')}</Text>
          <View style={styles.chips}>
            {CURRENCIES.map((option) => {
              const active = currency === option;
              return (
                <Pressable
                  key={option}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => onCurrencyChange(option)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
        <DrawerFooter>
          <Button disabled={pending} onPress={onSave}>
            <Text style={styles.primaryText}>
              {pending ? t('common.saving') : t('common.saveChanges')}
            </Text>
          </Button>
          <Button variant="ghost" onPress={onEditFull}>
            <Text style={styles.linkText}>
              {t('groups.expense.editSplitAndDetails')}
            </Text>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  body: { gap: 10 },
  label: { color: '#111827', fontSize: 14, fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: '#FFF1F2', borderColor: '#F43F5E' },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#F43F5E' },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  linkText: { color: '#F43F5E', fontSize: 14, fontWeight: '600' },
});
