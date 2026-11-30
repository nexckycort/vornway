import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

export type ReportMember = {
  name: string;
  image: string | null;
  email: string | null;
  isCurrentUser: boolean;
  isOwner: boolean;
};

export function MemberIdentity({
  member,
  avatarSize,
}: {
  member: ReportMember;
  avatarSize: number;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      <MemberAvatar name={member.name} image={member.image} size={avatarSize} />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={styles.name}>
            {member.name}
            {member.isCurrentUser ? (
              <Text style={styles.you}> ({t('groups.reports.you')})</Text>
            ) : null}
          </Text>
          {member.isOwner ? (
            <View style={styles.ownerBadge}>
              <Text style={styles.ownerText}>{t('groups.reports.owner')}</Text>
            </View>
          ) : null}
        </View>
        <Text numberOfLines={1} style={styles.email}>
          {member.email ?? t('groups.reports.unlinked')}
        </Text>
      </View>
    </View>
  );
}

export function MemberAvatar({
  name,
  image,
  size,
}: {
  name: string;
  image: string | null;
  size: number;
}) {
  const shape = { borderRadius: size / 2, height: size, width: size };
  if (image) {
    return (
      <Image
        source={{ uri: image }}
        accessibilityLabel={name}
        contentFit="cover"
        style={[styles.image, shape]}
      />
    );
  }
  return (
    <View style={[styles.fallback, shape]}>
      <Text style={styles.initials}>{memberInitials(name)}</Text>
    </View>
  );
}

function memberInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 12 },
  body: { flex: 1, minWidth: 0 },
  nameRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  name: {
    color: colors.heading,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  you: { color: colors.subtle, fontSize: 12, fontWeight: '400' },
  ownerBadge: {
    backgroundColor: '#FFFBEB',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ownerText: { color: '#B45309', fontSize: 11, fontWeight: '500' },
  email: { color: colors.muted, fontSize: 12 },
  image: { borderColor: '#E5E7EB', borderWidth: 1 },
  fallback: {
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
  },
  initials: { color: colors.heading, fontSize: 14, fontWeight: '600' },
});
