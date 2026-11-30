import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import {
  MemberIdentity,
  type ReportMember,
} from '../../components/member-identity';
import { ReportCard } from '../../components/report-card';

export type CategoryParticipant = ReportMember & {
  memberId: string;
  amount: number;
  selected: boolean;
};

export function CategoryParticipants({
  participants,
  currency,
  onToggle,
}: {
  participants: CategoryParticipant[];
  currency: string;
  onToggle: (memberId: string) => void;
}) {
  const { t, locale } = useI18n();
  return (
    <ReportCard style={styles.card}>
      <View>
        <Text style={styles.title}>{t('groups.reports.participants')}</Text>
        <Text style={styles.copy}>
          {t('groups.reports.peopleCount', { count: participants.length })}
        </Text>
      </View>
      {participants.length === 0 ? (
        <Text style={styles.empty}>
          {t('groups.reports.categoryNoParticipants')}
        </Text>
      ) : null}
      {participants.map((participant) => (
        <Pressable
          key={participant.memberId}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: participant.selected }}
          onPress={() => onToggle(participant.memberId)}
          style={[styles.row, participant.selected && styles.rowSelected]}
        >
          <MemberIdentity member={participant} avatarSize={40} />
          <Text style={styles.amount}>
            {formatCurrency(currency, participant.amount, locale)}
          </Text>
        </Pressable>
      ))}
    </ReportCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  title: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  copy: { color: colors.muted, fontSize: 12, marginTop: 4 },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    color: colors.muted,
    fontSize: 14,
    overflow: 'hidden',
    padding: 16,
  },
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.surface,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  rowSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  amount: { color: colors.heading, fontSize: 14, fontWeight: '600' },
});
