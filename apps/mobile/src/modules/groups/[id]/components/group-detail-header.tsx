import {
  Add01Icon,
  ArrowLeftIcon,
  ArrowUpRightIcon,
  BarChartIcon,
  InformationCircleIcon,
  MoreHorizontalIcon,
  QrCodeIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import { Image } from 'expo-image';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

type Group = ApiSuccess<'groups', 'get'>;

const currencyFlags: Record<string, string> = {
  COP: '🇨🇴',
  USD: '🇺🇸',
  EUR: '🇪🇺',
  GBP: '🇬🇧',
  MXN: '🇲🇽',
  BRL: '🇧🇷',
};

const cardSurface = '#2C2226';

export function GroupDetailHeader({
  group,
  onBack,
  onOpenQr,
  onCreateExpense,
  onSettle,
  onOpenReports,
  onOpenSettings,
}: {
  group: Group;
  onBack: () => void;
  onOpenQr: () => void;
  onCreateExpense: () => void;
  onSettle: () => void;
  onOpenReports: () => void;
  onOpenSettings: () => void;
}) {
  const { locale, t } = useI18n();
  const { width } = useWindowDimensions();
  const isPersonal = group.type === 'personal';
  const balances =
    group.memberBalances.find((member) => member.isCurrentUser)?.balances ?? {};
  const currencies = Array.from(
    new Set([...Object.keys(group.totals), ...Object.keys(balances)]),
  );
  const visibleCurrencies = currencies.length > 0 ? currencies : ['COP'];
  const isMultiCurrency = visibleCurrencies.length > 1;
  const cardWidth = isMultiCurrency ? width - 64 : undefined;

  const cards = visibleCurrencies.map((currency) => {
    const balance = balances[currency] ?? 0;
    const hasBalance = Math.abs(balance) >= 0.01;
    return (
      <View
        key={currency}
        style={[
          styles.totalCard,
          hasBalance ? null : styles.totalCardCentered,
          cardWidth ? { width: cardWidth } : null,
        ]}
      >
        <View style={styles.currencyLabel}>
          <Text style={styles.flag}>{currencyFlags[currency] ?? '💱'}</Text>
          <Text style={styles.currency}>{currency}</Text>
        </View>
        <Text style={styles.totalLabel}>{t('groups.header.totalSpent')}</Text>
        <Text numberOfLines={1} style={styles.total}>
          {formatCurrency(
            currency,
            Math.abs(group.totals[currency] ?? 0),
            locale,
          )}
        </Text>
        {hasBalance ? (
          <Text style={styles.balance}>
            {balance > 0
              ? t('groups.header.theyOweYou')
              : t('groups.header.youOwe')}{' '}
            <Text style={balance > 0 ? styles.owed : styles.owing}>
              {formatCurrency(currency, Math.abs(balance), locale)}
            </Text>
          </Text>
        ) : null}
      </View>
    );
  });

  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <Pressable
          accessibilityLabel={t('common.back')}
          accessibilityRole="button"
          onPress={onBack}
          style={styles.backButton}
        >
          <HugeiconsIcon icon={ArrowLeftIcon} size={16} color="#FFFFFF" />
        </Pressable>
        <View style={styles.titleCopy}>
          <View style={styles.nameRow}>
            {group.imageUrl ? (
              <Image
                source={{ uri: group.imageUrl }}
                style={styles.groupImage}
              />
            ) : null}
            <Text numberOfLines={1} style={styles.groupName}>
              {group.name}
            </Text>
          </View>
          {group.description ? (
            <Text numberOfLines={1} style={styles.description}>
              {` · ${group.description}`}
            </Text>
          ) : null}
        </View>
        {isPersonal ? null : (
          <Pressable
            accessibilityLabel={t('groups.header.qrAria')}
            accessibilityRole="button"
            onPress={onOpenQr}
            style={styles.qrButton}
          >
            <HugeiconsIcon icon={QrCodeIcon} size={24} color="#FFFFFF" />
          </Pressable>
        )}
      </View>

      {isMultiCurrency ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={(cardWidth ?? 0) + 12}
          decelerationRate="fast"
          contentContainerStyle={styles.cardsRow}
          style={styles.cardsScroller}
        >
          {cards}
        </ScrollView>
      ) : (
        cards
      )}
      {isMultiCurrency ? (
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            {t('groups.header.multiCurrencyHint')}
          </Text>
          <HugeiconsIcon
            icon={InformationCircleIcon}
            size={16}
            color="#FFFFFF"
          />
        </View>
      ) : null}

      <View style={styles.actions}>
        <HeaderAction
          icon={Add01Icon}
          label={t('groups.actions.createExpense')}
          onPress={onCreateExpense}
          tone="primary"
        />
        {isPersonal ? null : (
          <HeaderAction
            icon={ArrowUpRightIcon}
            label={t('groups.actions.settle')}
            onPress={onSettle}
          />
        )}
        <HeaderAction
          icon={BarChartIcon}
          label={t('groups.actions.reports')}
          onPress={onOpenReports}
        />
        <HeaderAction
          icon={MoreHorizontalIcon}
          label={t('groups.actions.settings')}
          onPress={onOpenSettings}
        />
      </View>
    </View>
  );
}

function HeaderAction({
  icon,
  label,
  onPress,
  tone = 'surface',
}: {
  icon: IconSvgElement;
  label: string;
  onPress: () => void;
  tone?: 'primary' | 'surface';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.action}
    >
      <View style={[styles.actionIcon, actionToneStyles[tone]]}>
        <HugeiconsIcon icon={icon} size={20} color="#FFFFFF" />
      </View>
      <Text numberOfLines={1} style={styles.actionLabel}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#100B0C',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  titleRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  backButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radii.full,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  qrButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radii.full,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  titleCopy: { flex: 1, minWidth: 0 },
  nameRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  groupImage: { borderRadius: 18, height: 44, width: 44 },
  groupName: {
    color: '#FFFFFF',
    flexShrink: 1,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  description: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 14,
    lineHeight: 20,
  },
  cardsScroller: { marginHorizontal: -16 },
  cardsRow: { gap: 12, paddingHorizontal: 16 },
  totalCard: {
    backgroundColor: cardSurface,
    borderRadius: 24,
    boxShadow: '0 18px 35px rgba(0, 0, 0, 0.18)',
    marginBottom: 8,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  totalCardCentered: { justifyContent: 'center', minHeight: 126 },
  currencyLabel: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  flag: { fontSize: 16, lineHeight: 20 },
  currency: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: '500',
  },
  totalLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 12,
  },
  total: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 32,
    marginTop: 8,
  },
  balance: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 12,
    marginTop: 16,
  },
  owed: { color: '#34D399', fontWeight: '600' },
  owing: { color: '#FF4D6A', fontWeight: '600' },
  hint: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    marginTop: 4,
  },
  hintText: { color: 'rgba(255,255,255,0.85)', flexShrink: 1, fontSize: 10 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 10 },
  action: { alignItems: 'center', flex: 1, gap: 4, minWidth: 0 },
  actionIcon: {
    alignItems: 'center',
    borderRadius: 14,
    height: 36,
    justifyContent: 'center',
    width: '100%',
  },
  actionLabel: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
});

const actionToneStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
    boxShadow: '0 8px 18px rgba(222, 3, 77, 0.2)',
  },
  surface: { backgroundColor: cardSurface },
});
