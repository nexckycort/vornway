import type { ApiSuccess } from '@vornway/api-client';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { MemberAvatar } from './member-avatar';

type Group = ApiSuccess<'groups', 'get'>;

export function BalancesSection({
  group,
  onOpenMember,
}: {
  group: Group;
  onOpenMember: (memberId: string) => void;
}) {
  const { locale, t } = useI18n();
  if (group.memberBalances.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>{t('groups.detail.balancesTitle')}</Text>
        <Text style={styles.count}>
          {t('groups.detail.balancesCount', {
            count: group.memberBalances.length,
          })}
        </Text>
      </View>
      {group.memberBalances.map((member) => {
        const identity = group.members.find(
          (item) => item.id === member.memberId,
        );
        const entries = Object.entries(member.balances).filter(
          ([, amount]) => Math.abs(amount) >= 1,
        );
        return (
          <Pressable
            key={member.memberId}
            accessibilityRole="button"
            onPress={() => onOpenMember(member.memberId)}
            style={styles.card}
          >
            <MemberAvatar name={member.name} image={identity?.image} />
            <View style={styles.copy}>
              <Text numberOfLines={1} style={styles.name}>
                {member.name}
                {member.isCurrentUser ? (
                  <Text style={styles.you}> {t('groups.detail.you')}</Text>
                ) : null}
              </Text>
              <Text numberOfLines={1} style={styles.email}>
                {identity?.email ?? t('groups.detail.unlinked')}
              </Text>
              {entries.length === 0 ? (
                <Text style={styles.email}>
                  {t('groups.detail.noMovements')}
                </Text>
              ) : (
                entries.map(([currency, amount]) => (
                  <Text
                    key={currency}
                    style={[
                      styles.entry,
                      amount > 0 ? styles.positive : styles.negative,
                    ]}
                  >
                    {t(
                      amount > 0
                        ? 'groups.detail.memberIsOwed'
                        : 'groups.detail.memberOwes',
                      {
                        amount: formatCurrency(
                          currency,
                          Math.abs(amount),
                          locale,
                        ),
                      },
                    )}
                  </Text>
                ))
              )}
            </View>
            <View style={styles.totals}>
              {entries.map(([currency, amount]) => (
                <Text
                  key={currency}
                  numberOfLines={1}
                  style={[
                    styles.total,
                    amount > 0 ? styles.positive : styles.negative,
                  ]}
                >
                  {amount > 0 ? '+' : ''}
                  {formatCurrency(currency, amount, locale)}
                </Text>
              ))}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 8, marginTop: 28 },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  title: {
    color: colors.heading,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  count: { color: colors.subtle, fontSize: 12 },
  card: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 16,
    padding: 16,
  },
  copy: { flex: 1, minWidth: 0 },
  name: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  you: { color: colors.subtle, fontSize: 12, fontWeight: '400' },
  email: { color: colors.subtle, fontSize: 12 },
  entry: { fontSize: 12, fontWeight: '500', marginTop: 4 },
  totals: { alignItems: 'flex-end', maxWidth: 112 },
  total: { fontSize: 14, fontWeight: '600' },
  positive: { color: '#059669' },
  negative: { color: '#E11D48' },
});
