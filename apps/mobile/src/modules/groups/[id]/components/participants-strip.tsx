import { Add01Icon, ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { MemberAvatar } from './member-avatar';

export function ParticipantsStrip({
  members,
  participantCount,
  onOpenParticipants,
}: {
  members: readonly { id: string; name: string; image: string | null }[];
  participantCount: number;
  onOpenParticipants: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.section}>
      <View style={styles.titleRow}>
        <Pressable
          accessibilityRole="button"
          onPress={onOpenParticipants}
          style={styles.titleButton}
        >
          <Text style={styles.title}>{t('groups.detail.participants')}</Text>
          <HugeiconsIcon
            icon={ChevronRightIcon}
            size={16}
            color={colors.subtle}
          />
        </Pressable>
        <Text style={styles.count}>
          {t('groups.detail.memberCount', { count: participantCount })}
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        <Pressable
          accessibilityRole="button"
          onPress={onOpenParticipants}
          style={styles.item}
        >
          <View style={styles.addCircle}>
            <HugeiconsIcon icon={Add01Icon} size={16} color={colors.subtle} />
          </View>
          <Text numberOfLines={1} style={styles.name}>
            {t('groups.detail.addParticipant')}
          </Text>
        </Pressable>
        {members.slice(0, 6).map((member) => (
          <View key={member.id} style={styles.item}>
            <MemberAvatar name={member.name} image={member.image} />
            <Text numberOfLines={1} style={styles.name}>
              {member.name}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 20, marginTop: 16 },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  titleButton: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  title: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  count: { color: colors.subtle, fontSize: 12 },
  row: { gap: 12, paddingBottom: 4 },
  item: { alignItems: 'center', gap: 4, minWidth: 62 },
  addCircle: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D1D5DB',
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 2,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  name: { color: colors.muted, fontSize: 11, maxWidth: 62 },
});
