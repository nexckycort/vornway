import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { MemberIdentity, type ReportMember } from './member-identity';
import { ReportCard } from './report-card';

export type BalanceMember = ReportMember & {
  memberId: string;
  balances: Record<string, number>;
};

export function BalanceTab({ members }: { members: BalanceMember[] }) {
  const { t, locale } = useI18n();
  const visible = members
    .map((member) => ({
      ...member,
      entries: Object.entries(member.balances).filter(
        ([, amount]) => Math.abs(amount) >= 1,
      ),
    }))
    .filter((member) => member.entries.length > 0)
    .sort((left, right) =>
      left.isCurrentUser === right.isCurrentUser
        ? 0
        : left.isCurrentUser
          ? -1
          : 1,
    );
  return (
    <>
      <View style={styles.heading}>
        <Text style={styles.title}>{t('groups.reports.balanceTitle')}</Text>
        <Text style={styles.copy}>{t('groups.reports.balanceCopy')}</Text>
      </View>
      {visible.length === 0 ? (
        <Text style={styles.empty}>{t('groups.reports.noMovements')}</Text>
      ) : null}
      <View style={styles.list}>
        {visible.map((member) => (
          <ReportCard key={member.memberId} style={styles.card}>
            <MemberIdentity member={member} avatarSize={44} />
            <View style={styles.entries}>
              {member.entries.map(([currency, amount]) => {
                const owesYou = amount > 0;
                const formatted = formatCurrency(
                  currency,
                  Math.abs(amount),
                  locale,
                );
                return (
                  <View key={currency} style={styles.entry}>
                    <HugeiconsIcon
                      icon={owesYou ? ArrowUpRightIcon : ArrowDownLeftIcon}
                      size={16}
                      color={owesYou ? '#059669' : '#E11D48'}
                    />
                    <Text numberOfLines={1} style={styles.entryLabel}>
                      {t(
                        owesYou
                          ? 'groups.reports.owesYou'
                          : 'groups.reports.youOwe',
                        { amount: formatted },
                      )}
                    </Text>
                    <Text
                      style={[
                        styles.entryAmount,
                        owesYou ? styles.positive : styles.negative,
                      ]}
                    >
                      {owesYou ? '+' : ''}
                      {formatCurrency(currency, amount, locale)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </ReportCard>
        ))}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: 12, marginTop: 16 },
  title: {
    color: colors.heading,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  copy: { color: colors.muted, fontSize: 12, marginTop: 4 },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    color: colors.muted,
    fontSize: 14,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  list: { gap: 8 },
  card: { borderRadius: 24, gap: 12 },
  entries: { gap: 8 },
  entry: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  entryLabel: { color: colors.text, flex: 1, fontSize: 14, minWidth: 0 },
  entryAmount: { fontSize: 14, fontWeight: '600' },
  positive: { color: '#059669' },
  negative: { color: '#E11D48' },
});
