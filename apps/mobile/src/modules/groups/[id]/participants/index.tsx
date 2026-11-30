import {
  Delete02Icon,
  Share02Icon,
  UnlinkIcon,
  UserAdd01Icon,
  UserSettings01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { inviteLink } from '../components/invite-qr-drawer';
import { PageLayout, pageStyles } from '../components/page-layout';
import { IconAction, MemberCard, MemberPills } from './member-card';

export default function GroupParticipantsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { replace } = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(timeout);
  }, [search]);
  const membersQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const usersQuery = useQuery({
    ...api.groups.searchMembers.queryOptions({
      params: { id: id ?? '' },
      query: { query: debouncedSearch },
    }),
    enabled: debouncedSearch.length > 1,
  });
  const invalidate = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      queryClient.invalidateQueries({ queryKey: api.groups.key() }),
    ]);
  };
  const addMutation = useMutation({
    mutationFn: (participant: { name: string; linkedUserId?: string }) =>
      api.groups.addMember.request({
        params: { id: id ?? '' },
        payload: participant,
      }),
    onSuccess: invalidate,
  });
  const removeMutation = useMutation({
    mutationFn: (memberId: string) =>
      api.groups.removeMember.request({
        params: { id: id ?? '', memberId },
      }),
    onSuccess: invalidate,
  });
  const unlinkMutation = useMutation({
    mutationFn: (memberId: string) =>
      api.groups.unlinkMember.request({
        params: { id: id ?? '', memberId },
      }),
    onSuccess: invalidate,
  });
  const transferMutation = useMutation({
    mutationFn: (memberId: string) =>
      api.groups.transferOwner.request({
        params: { id: id ?? '' },
        payload: { memberId },
      }),
    onSuccess: invalidate,
  });
  const group = membersQuery.data;
  const members = group?.members ?? [];
  const inviteCode = group?.inviteCode ?? null;
  const isOwner = group?.isOwner ?? false;
  const currentMemberId = group?.myMembership?.id;
  const addParticipant = (participant: {
    name: string;
    linkedUserId?: string;
  }) =>
    addMutation.mutate(participant, {
      onSuccess: () => {
        setName('');
        setSearch('');
      },
      onError: () => Alert.alert(t('groups.participants.addFailed')),
    });
  const confirm = (
    title: string,
    message: string,
    action: string,
    onConfirm: () => void,
  ) =>
    Alert.alert(title, message, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: action, style: 'destructive', onPress: onConfirm },
    ]);

  return (
    <PageLayout
      title={t('groups.participants.title')}
      onBack={() => replace(`/groups/${id}` as never)}
    >
      <ScrollView
        contentContainerStyle={[pageStyles.content, styles.content]}
        keyboardShouldPersistTaps="handled"
      >
        {membersQuery.isLoading ? <Spinner color={colors.primary} /> : null}
        {membersQuery.isError ? (
          <View style={[pageStyles.errorBox, styles.gap]}>
            <Text style={pageStyles.errorText}>
              {t('groups.participants.loadFailed')}
            </Text>
            <Button
              variant="outline"
              onPress={() => void membersQuery.refetch()}
            >
              <Text style={pageStyles.outlineText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : null}
        {inviteCode ? (
          <View style={styles.shareCard}>
            <Text style={styles.shareTitle}>
              {t('groups.participants.shareLinkTitle')}
            </Text>
            <View style={styles.inlineRow}>
              <View style={styles.linkBox}>
                <Text selectable numberOfLines={1} style={styles.linkText}>
                  {inviteLink(inviteCode)}
                </Text>
              </View>
              <Pressable
                accessibilityLabel={t('groups.participants.shareLink')}
                accessibilityRole="button"
                onPress={() =>
                  void Share.share({
                    message: t('groups.detail.shareInviteMessage', {
                      name: group?.name ?? '',
                      url: inviteLink(inviteCode),
                    }),
                  })
                }
                style={[styles.squareButton, styles.squareButtonSmall]}
              >
                <HugeiconsIcon icon={Share02Icon} size={16} color="#FFFFFF" />
              </Pressable>
            </View>
          </View>
        ) : null}

        <View>
          <Text style={styles.label}>{t('groups.participants.manualAdd')}</Text>
          <View style={styles.inlineRow}>
            <Input
              value={name}
              onChangeText={setName}
              onSubmitEditing={() => {
                if (name.trim() && !addMutation.isPending) {
                  addParticipant({ name: name.trim() });
                }
              }}
              placeholder={t('groups.participants.namePlaceholder')}
              style={styles.field}
            />
            <Pressable
              accessibilityLabel={t('groups.participants.addAria')}
              accessibilityRole="button"
              disabled={!name.trim() || addMutation.isPending}
              onPress={() => addParticipant({ name: name.trim() })}
              style={[
                styles.squareButton,
                !name.trim() || addMutation.isPending ? styles.disabled : null,
              ]}
            >
              <HugeiconsIcon icon={UserAdd01Icon} size={20} color="#FFFFFF" />
            </Pressable>
          </View>
          <Text style={styles.hint}>
            {t('groups.participants.manualAddCopy')}
          </Text>
        </View>

        <View>
          <Text style={styles.label}>
            {t('groups.participants.nameOrUsername')}
          </Text>
          <Input
            value={search}
            onChangeText={setSearch}
            placeholder={t('groups.participants.searchPlaceholder')}
            style={styles.field}
          />
          {usersQuery.isFetching ? (
            <Text style={styles.status}>
              {t('groups.participants.searching')}
            </Text>
          ) : null}
          {usersQuery.isError ? (
            <Pressable onPress={() => void usersQuery.refetch()}>
              <Text style={styles.status}>
                {t('groups.participants.searchFailed')}
              </Text>
            </Pressable>
          ) : null}
          {debouncedSearch &&
          !usersQuery.isFetching &&
          !usersQuery.isError &&
          usersQuery.data?.data.length === 0 ? (
            <Text style={styles.status}>
              {t('groups.participants.noSearchResults')}
            </Text>
          ) : null}
          {(usersQuery.data?.data ?? []).map((user) => (
            <Pressable
              key={user.id}
              accessibilityRole="button"
              disabled={addMutation.isPending || user.isAlreadyMember}
              onPress={() =>
                addParticipant({ name: user.name, linkedUserId: user.id })
              }
              style={styles.candidate}
            >
              <View style={styles.candidateCopy}>
                <Text numberOfLines={1} style={styles.candidateName}>
                  {user.name}
                </Text>
                <Text numberOfLines={1} style={styles.candidateMeta}>
                  {user.username ? `@${user.username}` : (user.email ?? '')}
                </Text>
              </View>
              <View style={styles.candidateBadges}>
                {user.isAlreadyMember ? (
                  <Text style={styles.badge}>
                    {t('groups.participants.alreadyInGroupBadge')}
                  </Text>
                ) : null}
                {user.isCurrentUser ? (
                  <Text style={styles.badge}>{t('common.user.you')}</Text>
                ) : null}
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.gap}>
          {members.map((member) => {
            const isCurrentMember =
              member.isCurrentUser || member.id === currentMemberId;
            const canManage = isOwner && member.id !== currentMemberId;
            const canManageAccount =
              canManage && member.role !== 'admin' && Boolean(member.userId);
            return (
              <MemberCard
                key={member.id}
                member={member}
                isCurrentMember={isCurrentMember}
                isOwnerMember={member.userId === group?.ownerId}
                details={
                  canManage ? (
                    <MemberPills
                      labels={[
                        t(
                          member.userId
                            ? 'groups.participants.linkedAccount'
                            : 'groups.participants.unlinked',
                        ),
                        t(
                          member.expenseCount > 0
                            ? 'groups.participants.cannotRemoveHasExpenses'
                            : 'groups.participants.canRemove',
                        ),
                      ]}
                    />
                  ) : null
                }
              >
                {canManageAccount ? (
                  <IconAction
                    icon={UserSettings01Icon}
                    color={colors.primary}
                    label={t('groups.participants.ownerTransferTitle')}
                    disabled={transferMutation.isPending}
                    onPress={() =>
                      confirm(
                        t('groups.participants.ownerTransferTitle'),
                        t('groups.participants.ownerTransferConfirm', {
                          name: member.name,
                        }),
                        t('groups.participants.yesTransferOwner'),
                        () => transferMutation.mutate(member.id),
                      )
                    }
                  />
                ) : null}
                {canManageAccount ? (
                  <IconAction
                    icon={UnlinkIcon}
                    color="#D97706"
                    label={t('groups.participants.unlinkTitle')}
                    disabled={unlinkMutation.isPending}
                    onPress={() =>
                      confirm(
                        t('groups.participants.unlinkTitle'),
                        t('groups.participants.unlinkConfirm', {
                          name: member.name,
                        }),
                        t('groups.participants.yesUnlink'),
                        () => unlinkMutation.mutate(member.id),
                      )
                    }
                  />
                ) : null}
                {canManage ? (
                  <IconAction
                    icon={Delete02Icon}
                    color="#EF4444"
                    label={t('groups.participants.removeTitle')}
                    disabled={
                      removeMutation.isPending || member.expenseCount > 0
                    }
                    onPress={() =>
                      confirm(
                        t('groups.participants.removeTitle'),
                        t('groups.participants.removeConfirm', {
                          name: member.name,
                        }),
                        t('groups.participants.yesRemove'),
                        () => removeMutation.mutate(member.id),
                      )
                    }
                  />
                ) : null}
              </MemberCard>
            );
          })}
        </View>
      </ScrollView>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  content: { gap: 20, paddingBottom: 152 },
  gap: { gap: 8 },
  shareCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
  },
  shareTitle: {
    color: colors.heading,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  inlineRow: { flexDirection: 'row', gap: 8 },
  linkBox: {
    backgroundColor: colors.surface,
    borderRadius: 18,
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
    paddingHorizontal: 12,
  },
  linkText: { color: colors.muted, fontSize: 12 },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  field: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    flex: 1,
    fontSize: 14,
    height: 48,
  },
  squareButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 18,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  squareButtonSmall: { height: 44, width: 44 },
  disabled: { opacity: 0.5 },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 16, marginTop: 8 },
  status: { color: colors.muted, fontSize: 14, marginTop: 12 },
  candidate: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  candidateCopy: { flex: 1, minWidth: 0 },
  candidateName: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  candidateMeta: { color: colors.muted, fontSize: 12 },
  candidateBadges: { alignItems: 'flex-end', gap: 4 },
  badge: {
    backgroundColor: colors.surface,
    borderRadius: 999,
    color: colors.muted,
    fontSize: 11,
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
});
