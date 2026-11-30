import {
  ArrowLeftRightIcon,
  ArrowUpDownIcon,
  ChevronLeftIcon,
  Refresh01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import {
  type AppLocale,
  formatCurrency,
  type MessageKey,
  useI18n,
} from '@/lib/i18n';
import { colors, fonts, radii, shadows } from '@/theme';

const CURRENCY_META: Record<string, { flag: string; name: MessageKey }> = {
  COP: { flag: '🇨🇴', name: 'common.currency.copFull' },
  USD: { flag: '🇺🇸', name: 'common.currency.usdFull' },
  EUR: { flag: '🇪🇺', name: 'common.currency.eurFull' },
  GBP: { flag: '🇬🇧', name: 'common.currency.gbpFull' },
  MXN: { flag: '🇲🇽', name: 'common.currency.mxnFull' },
  BRL: { flag: '🇧🇷', name: 'common.currency.brlFull' },
};

const currencyLabel = (currency: string) =>
  `${CURRENCY_META[currency]?.flag ?? '💱'} ${currency}`;

export default function ConverterScreen() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const [amount, setAmount] = useState('1');
  const [from, setFrom] = useState('EUR');
  const [to, setTo] = useState('COP');
  const [currencyDrawer, setCurrencyDrawer] = useState<'from' | 'to' | null>(
    null,
  );
  const converterQuery = useQuery(api.converter.rates.queryOptions());
  const data = converterQuery.data;
  const currencies = data?.currencies ?? ['EUR', 'COP', 'USD'];
  const selectedRate = useMemo(
    () =>
      data?.rates.find(
        (item) => item.baseCurrency === from && item.quoteCurrency === to,
      ),
    [data?.rates, from, to],
  );
  const parsedValue = Number(amount.replace(',', '.'));
  const value = Number.isFinite(parsedValue) ? parsedValue : 0;
  const currencyName = (currency: string, fallback: MessageKey) =>
    t(CURRENCY_META[currency]?.name ?? fallback);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('common.back')}
          onPress={() => router.back()}
          style={styles.back}
        >
          <HugeiconsIcon icon={ChevronLeftIcon} size={20} color="#1F2937" />
          <Text style={styles.backText}>{t('common.back')}</Text>
        </Pressable>

        {converterQuery.isLoading || (!data && !converterQuery.isError) ? (
          <Text style={styles.status}>{t('converter.loading')}</Text>
        ) : !data ? (
          <View style={[styles.panel, styles.errorPanel]}>
            <Text style={styles.errorTitle}>
              {t('converter.loadErrorTitle')}
            </Text>
            <Text style={styles.errorCopy}>{t('converter.loadErrorCopy')}</Text>
            <Button
              style={styles.errorButton}
              onPress={() => void converterQuery.refetch()}
            >
              <Text style={styles.primaryText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : (
          <>
            <View style={[styles.panel, styles.intro]}>
              <View style={styles.introIcon}>
                <HugeiconsIcon
                  icon={ArrowLeftRightIcon}
                  size={20}
                  color={colors.primary}
                />
              </View>
              <View style={styles.introCopy}>
                <Text style={styles.eyebrow}>{t('converter.header')}</Text>
                <Text style={styles.title}>{t('converter.title')}</Text>
                <Text style={styles.subtitle}>{t('converter.subtitle')}</Text>
              </View>
            </View>

            <View style={[styles.panel, styles.section]}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeaderCopy}>
                  <Text style={styles.sectionTitle}>
                    {t('converter.conversion')}
                  </Text>
                  <Text style={styles.small}>
                    {data.lastUpdatedAt
                      ? t('converter.lastUpdated', {
                          value: formatUpdatedAt(data.lastUpdatedAt, locale),
                        })
                      : t('converter.noRecentUpdates')}
                  </Text>
                </View>
                <View style={styles.badge}>
                  <HugeiconsIcon
                    icon={Refresh01Icon}
                    size={14}
                    color="#475569"
                  />
                  <Text style={styles.badgeText}>
                    {t('converter.approximate')}
                  </Text>
                </View>
              </View>

              <View style={styles.amountBox}>
                <Text style={styles.eyebrow}>{t('converter.amount')}</Text>
                <TextInput
                  value={amount}
                  onChangeText={setAmount}
                  keyboardType="decimal-pad"
                  placeholder="0"
                  placeholderTextColor={colors.subtle}
                  accessibilityLabel={t('converter.amount')}
                  style={styles.amountInput}
                />
              </View>

              <View style={styles.pair}>
                <CurrencyField
                  label={t('converter.from')}
                  value={currencyLabel(from)}
                  name={currencyName(from, 'converter.fromFallback')}
                  onPress={() => setCurrencyDrawer('from')}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('converter.conversion')}
                  onPress={() => {
                    setFrom(to);
                    setTo(from);
                  }}
                  style={({ pressed }) => [
                    styles.swap,
                    pressed && styles.pressed,
                  ]}
                >
                  <HugeiconsIcon
                    icon={ArrowLeftRightIcon}
                    size={16}
                    color={colors.primaryForeground}
                  />
                </Pressable>
                <CurrencyField
                  label={t('converter.to')}
                  value={currencyLabel(to)}
                  name={currencyName(to, 'converter.toFallback')}
                  onPress={() => setCurrencyDrawer('to')}
                />
              </View>

              <ConversionResult
                from={from}
                to={to}
                amount={value}
                rate={selectedRate?.rate}
              />
            </View>

            {data.disclaimer ? (
              <Text style={styles.disclaimer}>{data.disclaimer}</Text>
            ) : null}
          </>
        )}
      </ScrollView>
      <Drawer
        open={currencyDrawer !== null}
        onOpenChange={(open) => {
          if (!open) setCurrencyDrawer(null);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              {currencyDrawer === 'from'
                ? t('converter.from')
                : t('converter.to')}
            </DrawerTitle>
          </DrawerHeader>
          <View style={styles.options}>
            {currencies.map((currency) => {
              const selected =
                (currencyDrawer === 'from' ? from : to) === currency;
              return (
                <Button
                  key={currency}
                  variant={selected ? 'default' : 'outline'}
                  style={styles.option}
                  onPress={() => {
                    if (currencyDrawer === 'from') setFrom(currency);
                    else setTo(currency);
                    setCurrencyDrawer(null);
                  }}
                >
                  <Text
                    style={[styles.optionCode, selected && styles.primaryText]}
                  >
                    {currencyLabel(currency)}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={[styles.optionName, selected && styles.primaryText]}
                  >
                    {currencyName(currency, 'converter.toFallback')}
                  </Text>
                </Button>
              );
            })}
          </View>
        </DrawerContent>
      </Drawer>
    </SafeAreaView>
  );
}

function ConversionResult({
  from,
  to,
  amount,
  rate,
}: {
  from: string;
  to: string;
  amount: number;
  rate: number | undefined;
}) {
  const { locale, t } = useI18n();
  const converted = from === to ? amount : rate ? amount * rate : null;
  return (
    <View style={styles.result}>
      <Text style={styles.resultLabel}>{t('converter.result')}</Text>
      <Text style={styles.resultValue}>
        {converted === null
          ? t('converter.noRateAvailable')
          : formatCurrency(to, converted, locale)}
      </Text>
      <Text style={styles.resultCopy}>
        {from === to
          ? t('converter.sameCurrency')
          : rate
            ? t('converter.ratePair', {
                from,
                amount: formatCurrency(to, rate, locale),
              })
            : t('converter.missingRatePair', { from, to })}
      </Text>
    </View>
  );
}

function formatUpdatedAt(value: string | Date, locale: AppLocale) {
  return new Date(value).toLocaleDateString(
    locale === 'en' ? 'en-US' : 'es-CO',
    { day: '2-digit', hour: '2-digit', minute: '2-digit', month: 'short' },
  );
}

function CurrencyField({
  label,
  value,
  name,
  onPress,
}: {
  label: string;
  value: string;
  name: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.currencyBox, pressed && styles.pressed]}
    >
      <Text style={styles.eyebrow}>{label}</Text>
      <View style={styles.currencyRow}>
        <Text numberOfLines={1} style={styles.currencyValue}>
          {value}
        </Text>
        <HugeiconsIcon icon={ArrowUpDownIcon} size={16} color={colors.muted} />
      </View>
      <Text numberOfLines={1} style={styles.small}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: '#F5F7FB', flex: 1 },
  content: { paddingBottom: 24, paddingHorizontal: 16, paddingTop: 20 },
  back: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 8,
  },
  backText: { color: '#1F2937', fontSize: 14, fontWeight: '500' },
  status: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 48,
    textAlign: 'center',
  },
  panel: {
    ...shadows.card,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    marginTop: 16,
    padding: 16,
  },
  errorPanel: { borderRadius: 28, padding: 20 },
  errorTitle: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  errorCopy: { color: colors.muted, fontSize: 14, marginTop: 8 },
  errorButton: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingHorizontal: 20,
  },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  intro: {
    alignItems: 'flex-start',
    borderRadius: 28,
    flexDirection: 'row',
    gap: 12,
  },
  introIcon: {
    alignItems: 'center',
    backgroundColor: '#FFF1F5',
    borderRadius: radii['2xl'],
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  introCopy: { flex: 1, minWidth: 0 },
  eyebrow: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.foreground,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 30,
  },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 20, marginTop: 4 },
  section: { borderRadius: 30 },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  sectionHeaderCopy: { flexShrink: 1 },
  sectionTitle: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  small: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  badgeText: { color: '#475569', fontSize: 12, fontWeight: '500' },
  amountBox: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    marginTop: 16,
    padding: 16,
  },
  amountInput: {
    color: colors.foreground,
    fontFamily: fonts.semibold,
    fontSize: 30,
    padding: 0,
  },
  pair: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  currencyBox: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 22,
    borderWidth: 1,
    flex: 1,
    gap: 8,
    minWidth: 0,
    padding: 12,
  },
  currencyRow: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  currencyValue: {
    color: colors.foreground,
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
  },
  swap: {
    ...shadows.card,
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii['2xl'],
    height: 44,
    justifyContent: 'center',
    marginBottom: 4,
    width: 44,
  },
  pressed: { opacity: 0.82 },
  result: {
    backgroundColor: colors.foreground,
    borderRadius: 24,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  resultLabel: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    letterSpacing: 2.2,
    textTransform: 'uppercase',
  },
  resultValue: {
    color: colors.primaryForeground,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 36,
    marginTop: 8,
  },
  resultCopy: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 14,
    marginTop: 8,
  },
  disclaimer: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 24,
    marginTop: 16,
    paddingHorizontal: 4,
  },
  options: { gap: 8 },
  option: { justifyContent: 'space-between' },
  optionCode: { color: colors.foreground, fontSize: 15, fontWeight: '600' },
  optionName: { color: colors.muted, flexShrink: 1, fontSize: 13 },
});
