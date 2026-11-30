import { RepeatIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors, fonts, shadows } from '@/theme';
import { SettleAvatar, type SettleCounterpart } from './debt-section';

const CURRENCIES: Record<string, { flag: string; label: MessageKey }> = {
  COP: { flag: '🇨🇴', label: 'common.currency.copFull' },
  USD: { flag: '🇺🇸', label: 'common.currency.usdFull' },
  EUR: { flag: '🇪🇺', label: 'common.currency.eurFull' },
  GBP: { flag: '🇬🇧', label: 'common.currency.gbpFull' },
  MXN: { flag: '🇲🇽', label: 'common.currency.mxnFull' },
  BRL: { flag: '🇧🇷', label: 'common.currency.brlFull' },
};

export function SettleAmountStep({
  currency,
  amount,
  placeholder,
  counterpart,
  submitLabel,
  submitDisabled,
  onAmountChange,
  onChangeCounterpart,
  onSubmit,
}: {
  currency: string;
  amount: string;
  placeholder: string;
  counterpart: SettleCounterpart;
  submitLabel: string;
  submitDisabled: boolean;
  onAmountChange: (value: string) => void;
  onChangeCounterpart: (() => void) | undefined;
  onSubmit: () => void;
}) {
  const { t } = useI18n();
  const meta = CURRENCIES[currency];
  return (
    <View style={styles.container}>
      <View style={styles.amountRow}>
        <View>
          <Text style={styles.currency}>{currency}</Text>
          {meta ? (
            <Text style={styles.currencyLabel}>
              {meta.flag} {t(meta.label)}
            </Text>
          ) : null}
        </View>
        <TextInput
          autoFocus
          value={amount}
          onChangeText={onAmountChange}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor={colors.subtle}
          style={styles.amountInput}
        />
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={!onChangeCounterpart}
        onPress={onChangeCounterpart}
        style={({ pressed }) => [styles.counterpart, pressed && styles.pressed]}
      >
        <SettleAvatar name={counterpart.name} image={counterpart.image} />
        <View style={styles.counterpartBody}>
          <Text style={styles.counterpartLabel}>
            {t('groups.settle.counterpartLabel')}
          </Text>
          <Text numberOfLines={1} style={styles.counterpartName}>
            {counterpart.name}
          </Text>
        </View>
        {onChangeCounterpart ? (
          <HugeiconsIcon icon={RepeatIcon} size={16} color={colors.subtle} />
        ) : null}
      </Pressable>
      <View style={styles.footer}>
        <Button
          size="lg"
          disabled={submitDisabled}
          onPress={onSubmit}
          style={styles.submit}
        >
          <Text style={styles.submitText}>{submitLabel}</Text>
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 16 },
  amountRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  currency: {
    color: '#1F2937',
    fontFamily: fonts.regular,
    fontSize: 34,
    lineHeight: 38,
  },
  currencyLabel: { color: colors.subtle, fontSize: 14, marginTop: 8 },
  amountInput: {
    color: '#1F2937',
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 34,
    minWidth: 0,
    padding: 0,
    textAlign: 'right',
  },
  counterpart: {
    ...shadows.card,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E8EDF3',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  pressed: { opacity: 0.85 },
  counterpartBody: { flex: 1, minWidth: 0 },
  counterpartLabel: { color: colors.subtle, fontSize: 11 },
  counterpartName: { color: '#111827', fontSize: 14, fontWeight: '600' },
  footer: { marginTop: 'auto', paddingBottom: 16, paddingTop: 16 },
  submit: { minHeight: 56 },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '600',
  },
});
