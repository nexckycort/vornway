import { ChevronDownIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors, fonts } from '@/theme';
import { OptionsDrawer, RadioRow } from './options-drawer';

const currencyMeta: Record<
  string,
  { flag: string; symbol: string; name: MessageKey }
> = {
  COP: { flag: '🇨🇴', symbol: '$', name: 'common.currency.copFull' },
  USD: { flag: '🇺🇸', symbol: '$', name: 'common.currency.usdFull' },
  EUR: { flag: '🇪🇺', symbol: '€', name: 'common.currency.eurFull' },
  GBP: { flag: '🇬🇧', symbol: '£', name: 'common.currency.gbpFull' },
  MXN: { flag: '🇲🇽', symbol: '$', name: 'common.currency.mxnFull' },
  BRL: { flag: '🇧🇷', symbol: 'R$', name: 'common.currency.brlFull' },
};

export function AmountHeader({
  currency,
  amount,
  onAmountChange,
  onCurrencyPress,
  eyebrow,
}: {
  currency: string;
  amount: string;
  onAmountChange: (value: string) => void;
  onCurrencyPress: () => void;
  eyebrow?: string;
}) {
  const { t } = useI18n();
  const meta = currencyMeta[currency];
  return (
    <View style={styles.header}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('groups.expense.currencyTitle')}
          onPress={onCurrencyPress}
          style={styles.currency}
        >
          <Text style={styles.big}>{currency}</Text>
          <HugeiconsIcon icon={ChevronDownIcon} size={20} color="#4B5563" />
        </Pressable>
        <View style={styles.amount}>
          <Text style={styles.big}>{meta?.symbol ?? '$'}</Text>
          <TextInput
            accessibilityLabel={t('groups.expense.amount')}
            value={amount}
            onChangeText={onAmountChange}
            keyboardType="decimal-pad"
            placeholder="0"
            placeholderTextColor={colors.foreground}
            style={styles.input}
          />
        </View>
      </View>
      {meta ? (
        <View style={styles.meta}>
          <Text style={styles.flag}>{meta.flag}</Text>
          <Text style={styles.name}>{t(meta.name)}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function CurrencyDrawer({
  open,
  onOpenChange,
  options,
  value,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options: readonly string[];
  value: string;
  onChange: (currency: string) => void;
}) {
  const { t } = useI18n();
  return (
    <OptionsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.expense.currencyTitle')}
      description={t('groups.expense.currencyDescription')}
    >
      {options.map((option) => {
        const meta = currencyMeta[option];
        return (
          <RadioRow
            key={option}
            label={meta ? `${option} - ${t(meta.name)}` : option}
            leading={<Text style={styles.drawerFlag}>{meta?.flag}</Text>}
            selected={value === option}
            onPress={() => {
              onChange(option);
              onOpenChange(false);
            }}
          />
        );
      })}
    </OptionsDrawer>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 24, paddingHorizontal: 8 },
  eyebrow: {
    color: '#4C4C4C',
    fontSize: 12,
    lineHeight: 16,
    marginBottom: 12,
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  currency: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  big: { color: colors.foreground, fontSize: 36, lineHeight: 44 },
  amount: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'flex-end',
    minWidth: 0,
  },
  input: {
    color: colors.foreground,
    flexShrink: 1,
    fontFamily: fonts.regular,
    fontSize: 36,
    minWidth: 24,
    padding: 0,
    textAlign: 'right',
  },
  meta: { alignItems: 'center', flexDirection: 'row', gap: 6, marginTop: 4 },
  flag: { fontSize: 16 },
  name: { color: '#6B7280', fontSize: 14 },
  drawerFlag: { fontSize: 24 },
});
