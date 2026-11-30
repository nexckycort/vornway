import { CrownIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { MemberAvatar } from '../components/member-avatar';

type Member = ApiSuccess<'groups', 'get'>['members'][number];

export function MemberCard({
  member,
  isOwnerMember,
  isCurrentMember,
  details,
  children,
}: PropsWithChildren<{
  member: Member;
  isOwnerMember: boolean;
  isCurrentMember: boolean;
  details?: ReactNode;
}>) {
  const { t } = useI18n();

  return (
    <View style={styles.card}>
      <MemberAvatar
        name={member.name}
        image={member.image}
        size={40}
        tone="accent"
      />
      <View style={styles.copy}>
        <View style={styles.nameRow}>
          <Text numberOfLines={1} style={styles.name}>
            {member.name}
            {isCurrentMember ? (
              <Text style={styles.you}> {t('groups.participants.you')}</Text>
            ) : null}
          </Text>
          {isOwnerMember ? (
            <View style={styles.ownerBadge}>
              <HugeiconsIcon icon={CrownIcon} size={12} color="#B45309" />
              <Text style={styles.ownerText}>
                {t('groups.participants.owner')}
              </Text>
            </View>
          ) : null}
        </View>
        <Text numberOfLines={1} style={styles.email}>
          {member.email ?? t('groups.participants.unlinked')}
        </Text>
        {details}
      </View>
      {children ? <View style={styles.actions}>{children}</View> : null}
    </View>
  );
}

export function MemberPills({ labels }: { labels: string[] }) {
  return (
    <View style={styles.pills}>
      {labels.map((label) => (
        <Text key={label} style={styles.pill}>
          {label}
        </Text>
      ))}
    </View>
  );
}

export function IconAction({
  icon,
  color,
  label,
  disabled,
  onPress,
}: {
  icon: IconSvgElement;
  color: string;
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.iconButton, disabled ? styles.disabled : null]}
    >
      <HugeiconsIcon icon={icon} size={16} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  copy: { flex: 1, minWidth: 0 },
  nameRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  name: {
    color: colors.heading,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  you: { color: colors.subtle, fontSize: 12, fontWeight: '400' },
  ownerBadge: {
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  ownerText: { color: '#B45309', fontSize: 11, fontWeight: '500' },
  email: { color: colors.muted, fontSize: 12 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  pill: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    color: colors.subtle,
    fontSize: 12,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  actions: { flexDirection: 'row', gap: 8 },
  iconButton: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.input,
    borderRadius: 18,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  disabled: { opacity: 0.5 },
});
