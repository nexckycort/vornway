import { Cancel01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export type Participant = {
  name: string;
  userId?: string;
  username?: string | null;
  email?: string | null;
};

export type SearchCandidate = {
  id: string;
  name: string;
  username: string | null;
  email: string | null;
  isCurrentUser: boolean;
};

export function SearchResultRow({
  candidate,
  onPress,
}: {
  candidate: SearchCandidate;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={candidate.isCurrentUser}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        candidate.isCurrentUser && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.name}>
          {candidate.name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {candidate.username ? `@${candidate.username}` : candidate.email}
        </Text>
      </View>
      <Text style={styles.badge}>
        {candidate.isCurrentUser
          ? t('common.user.you')
          : t('groups.participants.linkUser')}
      </Text>
    </Pressable>
  );
}

export function AddedParticipantRow({
  participant,
  onRemove,
}: {
  participant: Participant;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.card}>
      <View style={styles.body}>
        <Text numberOfLines={1} style={styles.addedName}>
          {participant.name}
        </Text>
        <Text numberOfLines={1} style={styles.meta}>
          {participant.username
            ? `@${participant.username}`
            : (participant.email ?? t('groups.participants.manualParticipant'))}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('groups.participants.removeTitle')}
        hitSlop={8}
        onPress={onRemove}
        style={styles.remove}
      >
        <HugeiconsIcon icon={Cancel01Icon} size={16} color={colors.muted} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  disabled: { backgroundColor: colors.surface, opacity: 0.7 },
  pressed: { opacity: 0.8 },
  body: { flex: 1, minWidth: 0 },
  name: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  addedName: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  meta: { color: colors.muted, fontSize: 12 },
  badge: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    color: colors.muted,
    fontSize: 11,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  remove: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
});
