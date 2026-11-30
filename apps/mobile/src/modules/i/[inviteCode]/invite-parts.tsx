import { CheckIcon, UserGroupIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { inviteStyles } from './invite.styles';

const section = {
  backgroundColor: colors.card,
  borderColor: colors.border,
  borderRadius: 28,
  borderWidth: 1,
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.04)',
} as const;

export function InviteHero({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl?: string | null;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.hero}>
      <View style={styles.stack}>
        <View style={styles.stackBack} />
        <View style={styles.stackFront}>
          {imageUrl ? (
            <Image source={{ uri: imageUrl }} style={styles.stackImage} />
          ) : (
            <View style={styles.stackFallback}>
              <HugeiconsIcon
                icon={UserGroupIcon}
                size={28}
                color={colors.primary}
              />
            </View>
          )}
        </View>
      </View>
      <Text style={styles.welcome}>{t('invite.welcome', { group: name })}</Text>
    </View>
  );
}

export function MemberRow({
  name,
  selected,
  onPress,
}: {
  name: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.member, selected ? styles.memberSelected : null]}
    >
      <View style={styles.initial}>
        <Text style={styles.initialText}>
          {name.trim().charAt(0).toUpperCase() || 'U'}
        </Text>
      </View>
      <View style={styles.memberCopy}>
        <Text numberOfLines={1} style={styles.memberName}>
          {name}
        </Text>
        <Text numberOfLines={1} style={styles.memberEmail}>
          {t('invite.unassignedEmail')}
        </Text>
      </View>
      <Text style={styles.itsMe}>{t('invite.itsMe')}</Text>
    </Pressable>
  );
}

export function AlreadyMemberCard({
  groupName,
  onGo,
}: {
  groupName: string;
  onGo: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.alreadyMember}>
      <View style={styles.alreadyRow}>
        <View style={styles.checkTile}>
          <HugeiconsIcon icon={CheckIcon} size={20} color="#059669" />
        </View>
        <View style={styles.memberCopy}>
          <Text style={styles.alreadyTitle}>{t('invite.alreadyMember')}</Text>
          <Text style={styles.alreadyGroup}>{groupName}</Text>
        </View>
      </View>
      <Button size="lg" onPress={onGo}>
        <Text style={inviteStyles.primaryText}>{t('invite.goToGroup')}</Text>
      </Button>
    </View>
  );
}

export function ErrorCard({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();

  return (
    <View style={styles.error}>
      <Text style={styles.errorTitle}>{t('invite.loadFailed')}</Text>
      <Button variant="outline" onPress={onRetry} style={styles.errorButton}>
        <Text style={styles.errorButtonText}>{t('common.retry')}</Text>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    ...section,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  stack: { alignSelf: 'center', height: 96, width: 128 },
  stackBack: {
    backgroundColor: colors.primary,
    borderRadius: 30,
    height: 72,
    position: 'absolute',
    right: 4,
    top: 4,
    transform: [{ rotate: '12deg' }],
    width: 72,
  },
  stackFront: {
    backgroundColor: colors.surface,
    borderColor: colors.card,
    borderRadius: 28,
    borderWidth: 3,
    boxShadow: '0 14px 28px rgba(15, 23, 42, 0.14)',
    height: 76,
    left: 8,
    overflow: 'hidden',
    position: 'absolute',
    top: 8,
    width: 76,
  },
  stackImage: { height: '100%', width: '100%' },
  stackFallback: {
    alignItems: 'center',
    backgroundColor: '#FFF1F4',
    flex: 1,
    justifyContent: 'center',
  },
  welcome: {
    color: colors.foreground,
    fontSize: 27,
    fontWeight: '600',
    lineHeight: 34,
    marginTop: 12,
    textAlign: 'center',
  },
  member: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  memberSelected: {
    backgroundColor: 'rgba(222, 3, 77, 0.05)',
    borderColor: 'rgba(222, 3, 77, 0.3)',
  },
  initial: {
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    borderRadius: radii.md,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  initialText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  memberCopy: { flex: 1, minWidth: 0 },
  memberName: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  memberEmail: { color: colors.subtle, fontSize: 12 },
  itsMe: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    color: colors.foreground,
    fontSize: 14,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  alreadyMember: { ...section, gap: 16, padding: 20 },
  alreadyRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  checkTile: {
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    borderRadius: radii['2xl'],
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  alreadyTitle: { color: colors.foreground, fontSize: 16, fontWeight: '600' },
  alreadyGroup: { color: colors.muted, fontSize: 14 },
  error: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 28,
    borderWidth: 1,
    gap: 16,
    padding: 20,
  },
  errorTitle: { color: '#B91C1C', fontSize: 16, fontWeight: '600' },
  errorButton: { alignSelf: 'flex-start', borderColor: '#FECACA' },
  errorButtonText: { color: '#B91C1C', fontSize: 14, fontWeight: '500' },
});
