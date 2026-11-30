import {
  Delete02Icon,
  DownloadIcon,
  Logout01Icon,
  PencilIcon,
  QrCodeIcon,
  Share02Icon,
  SparklesIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { InviteQrDrawer, inviteLink } from '../components/invite-qr-drawer';
import { PageLayout, pageStyles } from '../components/page-layout';
import { SettingsRow, settingsStyles } from './settings-row';

export default function GroupSettingsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { push, replace } = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const [showQr, setShowQr] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const { data: session } = authClient.useSession();
  const userEmail = (session as { user?: { email?: string | null } } | null)
    ?.user?.email;
  const canManageAdvancedDetails =
    userEmail?.trim().toLowerCase() === 'junior110120@gmail.com';
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const group = groupQuery.data ?? null;
  const invalidate = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      queryClient.invalidateQueries({ queryKey: api.groups.key() }),
    ]);
  const mutation = useMutation({
    mutationFn: (value: boolean) =>
      api.groups.updateSettings.request({
        params: { id: id ?? '' },
        payload: { advancedExpenseDetailsEnabled: value },
      }),
    onSuccess: invalidate,
  });
  const deleteMutation = useMutation({
    mutationFn: () => api.groups.remove.request({ params: { id: id ?? '' } }),
    onSuccess: async () => {
      await invalidate();
      replace('/spaces' as never);
    },
  });
  const leaveMutation = useMutation({
    mutationFn: (memberId: string) =>
      api.groups.removeMember.request({
        params: { id: id ?? '', memberId },
      }),
    onSuccess: async () => {
      await invalidate();
      replace('/spaces' as never);
    },
  });
  async function shareInvite() {
    if (!group?.inviteCode) return;
    await Share.share({
      message: t('groups.detail.shareInviteMessage', {
        name: group.name,
        url: inviteLink(group.inviteCode),
      }),
    });
  }
  async function exportCsv() {
    if (!id || isExporting) return;
    setIsExporting(true);
    try {
      const csv = await api.groups.exportCsv.request({ params: { id } });
      await Share.share({
        title: t('groups.settings.exportShareTitle', {
          name: group?.name ?? '',
        }),
        message: csv.body,
      });
    } catch {
      Alert.alert(t('groups.settings.exportFailed'));
    } finally {
      setIsExporting(false);
    }
  }
  const confirmExit = () => {
    if (!group) return;
    if (group.isOwner) {
      Alert.alert(
        t('groups.settings.deleteGroupTitle'),
        t('groups.settings.deleteGroupCopy'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: t('groups.settings.yesDelete'),
            style: 'destructive',
            onPress: () => deleteMutation.mutate(),
          },
        ],
      );
      return;
    }
    const memberId = group.myMembership?.id;
    if (!memberId) return;
    Alert.alert(
      t('groups.settings.leaveGroupTitle'),
      t('groups.settings.leaveGroupCopy'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('groups.settings.yesLeave'),
          style: 'destructive',
          onPress: () => leaveMutation.mutate(memberId),
        },
      ],
    );
  };
  const goBack = () => replace(`/groups/${id}` as never);

  if (groupQuery.isLoading) {
    return (
      <PageLayout title={t('groups.settings.title')} onBack={goBack}>
        <View style={pageStyles.centered}>
          <Text style={pageStyles.muted}>{t('groups.settings.loading')}</Text>
        </View>
      </PageLayout>
    );
  }

  if (groupQuery.isError || !group) {
    return (
      <PageLayout title={t('groups.settings.title')} onBack={goBack}>
        <View style={[pageStyles.centered, styles.errorState]}>
          <View style={pageStyles.errorBox}>
            <Text style={pageStyles.errorText}>
              {t('groups.settings.loadError')}
            </Text>
          </View>
          <Button variant="outline" onPress={() => void groupQuery.refetch()}>
            <Text style={pageStyles.outlineText}>{t('common.retry')}</Text>
          </Button>
        </View>
      </PageLayout>
    );
  }

  const exitPending = deleteMutation.isPending || leaveMutation.isPending;

  return (
    <PageLayout title={t('groups.settings.title')} onBack={goBack}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.groupCard}>
          <View style={styles.groupImage}>
            {group.imageUrl ? (
              <Image
                source={{ uri: group.imageUrl }}
                style={styles.fill}
                contentFit="cover"
              />
            ) : (
              <HugeiconsIcon icon={QrCodeIcon} size={20} color="#E11D48" />
            )}
          </View>
          <View style={styles.groupCopy}>
            <Text numberOfLines={1} style={styles.groupName}>
              {group.name}
            </Text>
            <Text numberOfLines={1} style={styles.groupType}>
              {t(
                group.type === 'meta'
                  ? 'groups.settings.groupTypeGoal'
                  : 'groups.settings.groupTypeTrip',
              )}
            </Text>
          </View>
          <Pressable
            accessibilityLabel={t('groups.settings.editGroupAria')}
            accessibilityRole="button"
            onPress={() => push(`/groups/${id}/edit` as never)}
            style={styles.editButton}
          >
            <HugeiconsIcon icon={PencilIcon} size={16} color="#475569" />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={settingsStyles.sectionLabel}>
            {t('groups.settings.inviteParticipants')}
          </Text>
          <SettingsRow
            icon={QrCodeIcon}
            title={t('groups.settings.viewQrCode')}
            disabled={!group.inviteCode}
            onPress={() => setShowQr(true)}
          />
          <SettingsRow
            icon={Share02Icon}
            title={t('groups.settings.shareInvitationLink')}
            onPress={() => void shareInvite()}
          />
        </View>

        <View style={styles.sectionTight}>
          <Text style={settingsStyles.sectionLabel}>
            {t('groups.settings.otherSettings')}
          </Text>
          <SettingsRow
            icon={QrCodeIcon}
            title={t('groups.settings.manageCategoriesTitle')}
            onPress={() => push(`/groups/${id}/settings/categories` as never)}
          />
          <SettingsRow
            icon={DownloadIcon}
            title={t('groups.settings.exportExcel')}
            subtitle={t('groups.settings.exportExcelCopy')}
            trailing={
              isExporting ? (
                <Text style={settingsStyles.trailingText}>
                  {t('groups.settings.exporting')}
                </Text>
              ) : null
            }
            disabled={isExporting}
            onPress={() => void exportCsv()}
          />
          {canManageAdvancedDetails ? (
            <SettingsRow
              icon={SparklesIcon}
              title={t('groups.settings.advancedExpenseDetails')}
              subtitle={t('groups.settings.advancedExpenseDetailsCopy')}
              trailing={
                <Switch
                  accessibilityLabel={t(
                    'groups.settings.enableAdvancedExpenseDetailsAria',
                  )}
                  value={group.advancedExpenseDetailsEnabled}
                  disabled={mutation.isPending}
                  onValueChange={(value) => mutation.mutate(value)}
                />
              }
            />
          ) : null}
        </View>

        <View style={styles.dangerZone}>
          <Pressable
            accessibilityRole="button"
            disabled={
              exitPending || (!group.isOwner && !group.myMembership?.id)
            }
            onPress={confirmExit}
            style={[styles.dangerButton, exitPending ? styles.disabled : null]}
          >
            <HugeiconsIcon
              icon={group.isOwner ? Delete02Icon : Logout01Icon}
              size={20}
              color="#EF4444"
            />
            <Text style={styles.dangerText}>
              {t(
                group.isOwner
                  ? 'groups.settings.deleteGroupTitle'
                  : 'groups.settings.leaveGroupTitle',
              )}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
      <InviteQrDrawer
        open={showQr}
        onOpenChange={setShowQr}
        title={t('groups.settings.scanQrTitle')}
        description={t('groups.settings.scanQrCopy')}
        inviteCode={group.inviteCode}
        qrLabel={t('groups.settings.qrAlt', { name: group.name })}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 24 },
  groupCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  groupImage: {
    alignItems: 'center',
    backgroundColor: '#FFF1F5',
    borderRadius: 18,
    height: 48,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 48,
  },
  fill: { height: '100%', width: '100%' },
  groupCopy: { flex: 1, minWidth: 0 },
  groupName: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  groupType: { color: colors.muted, fontSize: 12 },
  editButton: {
    alignItems: 'center',
    borderColor: '#E5E7EB',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  section: { marginTop: 24 },
  sectionTight: { marginTop: 8 },
  dangerZone: {
    borderTopColor: '#E5E7EB',
    borderTopWidth: 1,
    marginTop: 4,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  dangerButton: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  dangerText: { color: '#EF4444', fontSize: 14, fontWeight: '500' },
  disabled: { opacity: 0.5 },
  errorState: { alignItems: 'stretch', gap: 16 },
});
