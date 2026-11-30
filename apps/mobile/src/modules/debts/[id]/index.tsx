import { MoreHorizontalIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ActivityRow } from '../components/activity-row';
import { DebtPage, debtHeaderStyles } from '../components/debt-page';
import { type DebtSheetState, DebtSheet } from '../components/debt-sheet';
import { debtPalette } from '../components/styles';
import {
  type Activity,
  dateLabel,
  debtProgress,
  formatDebtAmount,
} from '../format';

export default function DebtDetailScreen() {
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [sheet, setSheet] = useState<DebtSheetState | null>(null);
  const debtQuery = useQuery({
    ...api.debts.get.queryOptions({ params: { id } }),
    enabled: Boolean(id),
  });
  const debt = debtQuery.data;
  const header = (
    <PageHeader
      style={debtHeaderStyles.detail}
      title={t('debts.detailTitle')}
      onBack={() => router.replace('/debts' as never)}
      action={
        <Button
          variant="ghost"
          size="icon"
          accessibilityLabel={t('debts.moreActions')}
          disabled={!debt}
          onPress={() => setSheet({ mode: 'menu' })}
        >
          <HugeiconsIcon
            icon={MoreHorizontalIcon}
            size={22}
            color={debtPalette.ink}
          />
        </Button>
      }
    />
  );
  if (!debt)
    return (
      <DebtPage>
        {header}
        <Text style={styles.loading}>{t('common.loading')}</Text>
      </DebtPage>
    );

  const progress = debtProgress(debt);
  const activities: Activity[] = [
    ...debt.amounts.map((item) => ({
      kind: 'loan' as const,
      id: item.id,
      amount: item.amount,
      date: item.loanDate.toISOString(),
    })),
    ...debt.payments.map((item) => ({
      kind: 'payment' as const,
      id: item.id,
      amount: item.amount,
      date: item.paidAt.toISOString(),
      note: item.note,
    })),
  ].sort((left, right) => right.date.localeCompare(left.date));
  const days = [
    ...activities
      .reduce((groups, activity) => {
        const day = new Date(activity.date).toLocaleDateString('es-CO', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
        groups.set(day, [...(groups.get(day) ?? []), activity]);
        return groups;
      }, new Map<string, Activity[]>())
      .entries(),
  ];
  const openActivity = (activity: Activity) =>
    setSheet({ mode: 'activity', activity });

  return (
    <DebtPage>
      {header}
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.person}>{debt.counterpartyName}</Text>
        <Text style={styles.name}>{debt.name}</Text>
        <Text style={styles.amount}>
          {formatDebtAmount(debt.remainingAmount, debt.currency)}
        </Text>
        <Text style={styles.amountLabel}>
          {debt.status === 'paid'
            ? t('debts.paid')
            : t('debts.remainingAmount')}
        </Text>
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${progress}%` }]} />
        </View>
        <View style={styles.progressRow}>
          <Text style={styles.progressText}>
            {formatDebtAmount(debt.paidAmount, debt.currency)}{' '}
            {t('debts.paidAmount').toLowerCase()}
          </Text>
          <Text style={styles.progressText}>
            {Math.round(progress)}% {t('debts.paid').toLowerCase()}
          </Text>
        </View>
        <Text style={styles.due}>
          {debt.dueDate
            ? `${t('debts.dueDate')} · ${dateLabel(debt.dueDate)}`
            : t('debts.noDueDate')}
        </Text>
        {debt.description ? (
          <Text style={styles.due}>{debt.description}</Text>
        ) : null}

        {debt.status === 'paid' ? (
          <Text style={styles.paidBanner}>✓ {t('debts.paid')}</Text>
        ) : (
          <View style={styles.actions}>
            <Button
              style={[styles.action, styles.primaryAction]}
              onPress={() => setSheet({ mode: 'payment' })}
            >
              <Text style={styles.primaryText}>
                {t('debts.registerPayment')}
              </Text>
            </Button>
            <Button
              variant="outline"
              style={[styles.action, styles.secondaryAction]}
              onPress={() => setSheet({ mode: 'loan' })}
            >
              <Text numberOfLines={1} style={styles.outlineText}>
                + {t('debts.addAmount')}
              </Text>
            </Button>
          </View>
        )}

        <Text style={styles.sectionTitle}>{t('debts.activity')}</Text>
        <Text style={styles.sectionMeta}>
          {activities.length} {t('debts.movements')}
        </Text>
        <View style={styles.days}>
          {days.length === 0 ? (
            <Text style={styles.empty}>{t('debts.noActivity')}</Text>
          ) : (
            days.map(([day, items], index) => (
              <View
                key={day}
                style={[styles.day, index === 0 && styles.firstDay]}
              >
                <Text style={styles.dayLabel}>{day}</Text>
                {items.map((activity, itemIndex) => (
                  <ActivityRow
                    key={`${activity.kind}-${activity.id}`}
                    activity={activity}
                    currency={debt.currency}
                    first={itemIndex === 0}
                    onOpen={openActivity}
                  />
                ))}
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <DebtSheet debt={debt} sheet={sheet} onChange={setSheet} />
    </DebtPage>
  );
}

const styles = StyleSheet.create({
  loading: {
    color: colors.muted,
    fontSize: 14,
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  content: { paddingBottom: 152, paddingHorizontal: 16, paddingTop: 28 },
  person: { color: debtPalette.muted, fontSize: 14 },
  name: {
    color: debtPalette.ink,
    fontSize: 24,
    fontWeight: '600',
    letterSpacing: -0.4,
    marginTop: 4,
  },
  amount: {
    color: debtPalette.ink,
    fontSize: 36,
    fontWeight: '600',
    letterSpacing: -0.6,
    marginTop: 28,
  },
  amountLabel: { color: debtPalette.muted, fontSize: 14, marginTop: 4 },
  track: {
    backgroundColor: debtPalette.track,
    borderRadius: radii.full,
    height: 8,
    marginTop: 24,
    overflow: 'hidden',
  },
  bar: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: '100%',
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  progressText: { color: debtPalette.muted, fontSize: 12 },
  due: { color: debtPalette.faint, fontSize: 12, marginTop: 16 },
  paidBanner: {
    backgroundColor: debtPalette.paidSoft,
    borderRadius: radii['2xl'],
    color: debtPalette.paidStrong,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 28,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  actions: { flexDirection: 'row', gap: 8, marginTop: 28 },
  action: { borderRadius: radii['2xl'], minHeight: 48, paddingHorizontal: 8 },
  primaryAction: { flex: 1.2 },
  secondaryAction: { flex: 1 },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  outlineText: { color: debtPalette.ink, fontSize: 14, fontWeight: '500' },
  sectionTitle: {
    color: debtPalette.ink,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 36,
  },
  sectionMeta: { color: debtPalette.faint, fontSize: 12, marginTop: 4 },
  days: { marginTop: 16 },
  empty: { color: debtPalette.faint, fontSize: 14, paddingVertical: 32 },
  day: {
    borderBottomColor: debtPalette.hairline,
    borderBottomWidth: 1,
    paddingVertical: 12,
  },
  firstDay: { paddingTop: 0 },
  dayLabel: {
    color: 'rgba(0, 0, 0, 0.4)',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.3,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
});
