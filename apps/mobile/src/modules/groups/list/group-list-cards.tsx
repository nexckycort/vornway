import { UserGroupIcon, WifiOffIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Skeleton } from '@/components/ui/skeleton';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export function PendingGroupCard({
  name,
  onPress,
}: {
  name: string;
  onPress: () => void;
}) {
  const { t } = useI18n();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pending, pressed && styles.pressed]}
    >
      <View style={styles.pendingHeader}>
        <View style={styles.pendingTitleBlock}>
          <Text numberOfLines={1} style={styles.pendingTitle}>
            {name}
          </Text>
          <Text style={styles.pendingMeta}>{t('groups.createdOffline')}</Text>
        </View>
        <View style={styles.badge}>
          <HugeiconsIcon icon={WifiOffIcon} size={12} color={colors.primary} />
          <Text style={styles.badgeText}>{t('groups.pendingBadge')}</Text>
        </View>
      </View>
      <Text style={styles.pendingCopy}>{t('groups.pendingCopy')}</Text>
    </Pressable>
  );
}

export function GroupsEmptyState({ onCreate }: { onCreate: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <HugeiconsIcon icon={UserGroupIcon} size={28} color={colors.primary} />
      </View>
      <Text style={styles.emptyTitle}>{t('groups.noGroupsTitle')}</Text>
      <Text style={styles.emptyCopy}>{t('groups.noGroupsCopy')}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCreate}
        style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
      >
        <Text style={styles.emptyButtonText}>{t('common.createGroup')}</Text>
      </Pressable>
    </View>
  );
}

export function GroupsErrorNotice({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onRetry}
      style={styles.error}
    >
      <Text style={styles.errorText}>
        {t('groups.loadFailed')} · {t('common.retry')}
      </Text>
    </Pressable>
  );
}

export function GroupCardSkeleton() {
  return (
    <View style={styles.skeleton}>
      <View style={styles.skeletonMain}>
        <View style={styles.skeletonIdentity}>
          <Skeleton style={styles.skeletonImage} />
          <View style={styles.skeletonLines}>
            <Skeleton style={styles.skeletonTitle} />
            <Skeleton style={styles.skeletonShort} />
          </View>
        </View>
        <Skeleton style={styles.skeletonLabel} />
        <Skeleton style={styles.skeletonWide} />
      </View>
      <View style={styles.skeletonAvatars}>
        <Skeleton style={styles.skeletonAvatar} />
        <Skeleton style={styles.skeletonAvatar} />
        <Skeleton style={styles.skeletonAvatar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { transform: [{ translateY: 1 }] },
  pending: {
    backgroundColor: colors.card,
    borderColor: 'rgba(222, 3, 77, 0.35)',
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  pendingHeader: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  pendingTitleBlock: { flex: 1, minWidth: 0 },
  pendingTitle: {
    color: colors.foreground,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
  },
  pendingMeta: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  badge: {
    alignItems: 'center',
    backgroundColor: 'rgba(222, 3, 77, 0.1)',
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: { color: colors.primary, fontSize: 11, fontWeight: '500' },
  pendingCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 16,
  },
  empty: {
    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.06)',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: '#EEF2FF',
    borderRadius: radii['2xl'],
    height: 56,
    justifyContent: 'center',
    marginBottom: 16,
    width: 56,
  },
  emptyTitle: {
    color: colors.foreground,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: 44,
    justifyContent: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
  },
  emptyButtonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  error: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  skeleton: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 16,
    padding: 16,
  },
  skeletonMain: { flex: 1, gap: 12 },
  skeletonIdentity: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  skeletonImage: { borderRadius: radii['2xl'], height: 44, width: 44 },
  skeletonLines: { gap: 8 },
  skeletonTitle: { borderRadius: radii.full, height: 20, width: 128 },
  skeletonShort: {
    borderRadius: radii.full,
    height: 12,
    minHeight: 12,
    width: 80,
  },
  skeletonLabel: { borderRadius: radii.full, height: 16, width: 160 },
  skeletonWide: {
    borderRadius: radii.full,
    height: 12,
    minHeight: 12,
    width: '75%',
  },
  skeletonAvatars: { flexDirection: 'row', gap: 4 },
  skeletonAvatar: { borderRadius: radii.full, height: 32, width: 32 },
});
