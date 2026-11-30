import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { useUsernameRequirement } from '../../username/use-username-requirement';
import {
  AlreadyMemberCard,
  ErrorCard,
  InviteHero,
  MemberRow,
} from './invite-parts';
import { inviteStyles } from './invite.styles';

export default function InviteScreen() {
  const { inviteCode } = useLocalSearchParams<{ inviteCode: string }>();
  const { replace } = useRouter();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { ensureUsername, usernameDialog } = useUsernameRequirement();
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const previewQuery = useQuery({
    ...api.invites.preview.queryOptions({ params: { inviteCode } }),
    enabled: Boolean(inviteCode),
  });
  const acceptMutation = useMutation({
    ...api.invites.accept.mutationOptions(),
    onSuccess: (result) => openGroup(result.groupId),
  });
  async function openGroup(groupId: string) {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: api.groups.key() }),
      queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
    ]);
    replace(`/groups/${groupId}` as never);
  }

  async function acceptInvite(memberId?: string) {
    if (!(await ensureUsername())) return;
    acceptMutation.mutate(
      { params: { inviteCode }, payload: memberId ? { memberId } : {} },
      {
        onError: () => Alert.alert(t('invite.acceptFailed'), t('common.retry')),
      },
    );
  }

  const preview = previewQuery.data;
  const members = preview?.unregisteredMembers ?? [];
  const selectedMember = members.find(
    (member) => member.id === selectedMemberId,
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <PageHeader
        title={t('invite.title')}
        onBack={() => replace('/groups' as never)}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {previewQuery.isLoading ? (
          <Spinner color={colors.primary} />
        ) : previewQuery.isError || !preview?.group ? (
          <ErrorCard onRetry={() => void previewQuery.refetch()} />
        ) : preview.alreadyMember ? (
          <AlreadyMemberCard
            groupName={preview.group.name}
            onGo={() => {
              if (preview.group) void openGroup(preview.group.id);
            }}
          />
        ) : (
          <>
            <InviteHero
              name={preview.group.name}
              imageUrl={preview.group.imageUrl}
            />
            {members.length > 0 ? (
              <>
                <View style={styles.intro}>
                  <Text style={inviteStyles.sectionTitle}>
                    {t('invite.existingTitle')}
                  </Text>
                  <Text style={inviteStyles.sectionCopy}>
                    {t('invite.existingCopy')}
                  </Text>
                </View>
                <View style={styles.members}>
                  {members.map((member) => (
                    <MemberRow
                      key={member.id}
                      name={member.name}
                      selected={member.id === selectedMemberId}
                      onPress={() => setSelectedMemberId(member.id)}
                    />
                  ))}
                </View>
                <View style={styles.actions}>
                  <Button
                    size="lg"
                    disabled={!selectedMember || acceptMutation.isPending}
                    onPress={() => void acceptInvite(selectedMember?.id)}
                  >
                    {acceptMutation.isPending ? (
                      <Spinner color={colors.primaryForeground} />
                    ) : null}
                    <Text style={inviteStyles.primaryText}>
                      {acceptMutation.isPending
                        ? t('invite.linking')
                        : t('invite.linkAccount')}
                    </Text>
                  </Button>
                  <View style={styles.divider}>
                    <View style={styles.line} />
                    <Text style={styles.or}>{t('invite.or')}</Text>
                    <View style={styles.line} />
                  </View>
                  <ContinueButton
                    tone="dark"
                    isPending={acceptMutation.isPending}
                    onPress={() => void acceptInvite()}
                  />
                </View>
              </>
            ) : (
              <View style={styles.actions}>
                <View style={styles.intro}>
                  <Text style={inviteStyles.sectionTitle}>
                    {t('invite.newParticipantTitle')}
                  </Text>
                  <Text style={inviteStyles.sectionCopy}>
                    {t('invite.newParticipantCopy')}
                  </Text>
                </View>
                <ContinueButton
                  isPending={acceptMutation.isPending}
                  onPress={() => void acceptInvite()}
                />
              </View>
            )}
          </>
        )}
      </ScrollView>
      {usernameDialog}
    </SafeAreaView>
  );
}

function ContinueButton({
  isPending,
  onPress,
  tone = 'primary',
}: {
  isPending: boolean;
  onPress: () => void;
  tone?: 'primary' | 'dark';
}) {
  const { t } = useI18n();

  return (
    <Button
      size="lg"
      disabled={isPending}
      onPress={onPress}
      style={tone === 'dark' ? styles.darkButton : null}
    >
      {isPending ? <Spinner color={colors.primaryForeground} /> : null}
      <Text style={inviteStyles.primaryText}>
        {isPending ? t('invite.continuing') : t('invite.continueNew')}
      </Text>
    </Button>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.card, flex: 1 },
  content: { flexGrow: 1, gap: 16, paddingBottom: 24, paddingHorizontal: 16 },
  intro: { gap: 8, paddingHorizontal: 4 },
  members: { gap: 12 },
  actions: { gap: 12, marginTop: 'auto', paddingTop: 4 },
  divider: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 4,
  },
  line: { backgroundColor: colors.border, flex: 1, height: 1 },
  or: { color: colors.subtle, fontSize: 12 },
  darkButton: { backgroundColor: '#0B0B0B' },
});
