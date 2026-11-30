import {
  CirclePlusIcon,
  ImageAdd01Icon,
  UserAdd01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Network from 'expo-network';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { enqueueGroup, syncPendingGroups } from '@/lib/offline-group-queue';
import { PageHeader } from '@/modules/groups/[id]/reports/components/page-header';
import { colors } from '@/theme';
import { useUsernameRequirement } from '../../../username/use-username-requirement';
import {
  clearGroupDraft,
  loadGroupDraft,
  saveGroupDraft,
} from '../group-create-draft';
import { GroupCreated } from './components/group-created';
import {
  AddedParticipantRow,
  type Participant,
  SearchResultRow,
} from './components/participant-rows';

export default function GroupCreateParticipantsScreen() {
  const { name, type, description, draftId, from } = useLocalSearchParams<{
    name: string;
    type: 'espacio' | 'personal';
    description?: string;
    draftId?: string;
    from?: 'home' | 'groups';
  }>();
  const router = useRouter();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const { ensureUsername, usernameDialog } = useUsernameRequirement();
  const currentUserId = (session as { user?: { id?: string | null } } | null)
    ?.user?.id;
  const [input, setInput] = useState('');
  const [debouncedInput, setDebouncedInput] = useState('');
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState<string | null>(null);
  const [loadedDraftId, setLoadedDraftId] = useState<string | null>(null);
  const draftLoaded = !draftId || loadedDraftId === draftId;
  const personalCreationStartedRef = useRef(false);
  const [createdGroup, setCreatedGroup] = useState<{
    id: string;
    name: string;
    inviteCode?: string | null;
    queued?: boolean;
  } | null>(null);
  useEffect(() => {
    if (!draftId) return;
    void loadGroupDraft(draftId).then((draft) => {
      if (draft?.imageDataUrl) setImageDataUrl(draft.imageDataUrl);
      if (draft?.imageFileName) setImageFileName(draft.imageFileName);
      setLoadedDraftId(draftId);
    });
  }, [draftId]);
  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedInput(input.trim()), 250);
    return () => clearTimeout(timeout);
  }, [input]);
  const searchQuery = useQuery({
    ...api.users.search.queryOptions({ query: { query: debouncedInput } }),
    enabled: debouncedInput.length > 1,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      if (!name?.trim() || !type?.trim()) throw new Error('invalid');
      const payload = {
        name: name.trim(),
        type,
        ...(description?.trim() ? { description: description.trim() } : {}),
        participants,
      } as const;
      const network = await Network.getNetworkStateAsync();
      if (!network.isConnected || network.isInternetReachable === false) {
        const pending = await enqueueGroup(payload);
        return { id: pending.id, name: pending.payload.name, queued: true };
      }
      return api.groups.create.request({
        payload: {
          ...payload,
          ...(imageDataUrl
            ? {
                image: {
                  dataUrl: imageDataUrl,
                  fileName: imageFileName ?? 'group-image.jpg',
                },
              }
            : {}),
          participants,
        },
      });
    },
    onSuccess: (group) => {
      void Promise.all([
        queryClient.invalidateQueries({ queryKey: ['groups-list'] }),
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      ]);
      if (draftId) void clearGroupDraft(draftId);
      if ('queued' in group && group.queued) {
        void syncPendingGroups();
        if (type === 'personal') {
          router.replace('/spaces' as never);
          return;
        }
        setCreatedGroup({ ...group, queued: true });
        return;
      }
      if (type === 'personal') {
        router.replace(`/groups/${group.id}` as never);
        return;
      }
      setCreatedGroup(group);
    },
  });
  const createGroup = useCallback(async () => {
    if (!(await ensureUsername())) return false;
    createMutation.mutate(undefined, {
      onError: () => Alert.alert(t('groups.participants.createFailed')),
    });
    return true;
  }, [createMutation, ensureUsername, t]);
  useEffect(() => {
    if (
      type !== 'personal' ||
      !draftLoaded ||
      !name?.trim() ||
      personalCreationStartedRef.current
    ) {
      return;
    }
    personalCreationStartedRef.current = true;
    void createGroup()
      .then((started) => {
        if (!started) personalCreationStartedRef.current = false;
      })
      .catch(() => {
        personalCreationStartedRef.current = false;
      });
  }, [createGroup, draftLoaded, name, type]);
  function addParticipant(participant: Participant) {
    const normalized = participant.name.trim().toLocaleLowerCase('es-CO');
    if (
      !normalized ||
      participants.some(
        (current) =>
          (participant.userId && current.userId === participant.userId) ||
          current.name.trim().toLocaleLowerCase('es-CO') === normalized,
      )
    )
      return;
    setParticipants((current) => [...current, participant]);
    setInput('');
  }
  async function chooseImage() {
    const network = await Network.getNetworkStateAsync();
    if (!network.isConnected || network.isInternetReachable === false) {
      Alert.alert(t('groups.form.offlineImageUploadFailed'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset?.base64) {
      const nextImage = `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`;
      setImageDataUrl(nextImage);
      setImageFileName(asset.fileName ?? 'group-image.jpg');
      if (draftId) {
        void saveGroupDraft(draftId, {
          name: name?.trim() ?? '',
          type: type ?? 'espacio',
          description: description?.trim() ?? '',
          imageDataUrl: nextImage,
          imageFileName: asset.fileName ?? 'group-image.jpg',
        });
      }
    }
  }
  if (createdGroup) {
    return (
      <GroupCreated
        name={createdGroup.name}
        inviteLink={
          createdGroup.inviteCode
            ? `https://join.vornway.com/${createdGroup.inviteCode}`
            : ''
        }
        imageDataUrl={imageDataUrl}
        queued={Boolean(createdGroup.queued)}
        onBack={() =>
          router.replace({
            pathname: '/groups/new',
            params: { draftId, from: from ?? 'groups' },
          } as never)
        }
        onOpen={() =>
          router.replace(
            createdGroup.queued
              ? ('/spaces' as never)
              : (`/groups/${createdGroup.id}` as never),
          )
        }
      />
    );
  }
  const searchResults = (searchQuery.data?.data ?? []).map((user) => ({
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    isCurrentUser: user.id === currentUserId,
  }));
  const isSearching = debouncedInput.length > 1 && searchQuery.isFetching;
  const hasNoResults =
    debouncedInput.length > 1 &&
    searchQuery.isSuccess &&
    !searchQuery.isFetching &&
    searchResults.length === 0;
  const countLabel =
    participants.length === 0
      ? t('groups.participants.extraParticipantsNone')
      : participants.length === 1
        ? t('groups.participants.extraParticipantsOne')
        : t('groups.participants.extraParticipantsMany', {
            count: participants.length,
          });
  return (
    <SafeAreaView style={styles.screen}>
      <PageHeader
        title={t('groups.participants.title')}
        backLabel={t('common.back')}
        onBack={() =>
          router.replace({
            pathname: '/groups/new',
            params: {
              draftId,
              name,
              type,
              description,
              from: from ?? 'groups',
            },
          } as never)
        }
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              {imageDataUrl ? (
                <Image
                  source={{ uri: imageDataUrl }}
                  contentFit="cover"
                  style={styles.image}
                />
              ) : null}
              <View style={styles.summaryBody}>
                <Text numberOfLines={1} style={styles.groupName}>
                  {name || t('groups.form.selectionTitle')}
                </Text>
                <Text style={styles.groupType}>{type}</Text>
              </View>
            </View>
            <Button
              variant="outline"
              style={styles.imageButton}
              onPress={() => void chooseImage()}
            >
              <HugeiconsIcon
                icon={ImageAdd01Icon}
                size={16}
                color={colors.text}
              />
              <Text style={styles.outlineText}>
                {t('groups.form.uploadImage')}
              </Text>
            </Button>
          </View>
          <Text style={styles.label}>
            {t('groups.participants.nameOrUsername')}
          </Text>
          <View style={styles.inputRow}>
            <Input
              value={input}
              onChangeText={setInput}
              onSubmitEditing={() =>
                input.trim()
                  ? addParticipant({ name: input.trim() })
                  : undefined
              }
              placeholder={t('groups.participants.searchPlaceholder')}
              returnKeyType="done"
              style={styles.input}
            />
            <Button
              size="icon-lg"
              accessibilityLabel={t('groups.participants.addAria')}
              disabled={!input.trim()}
              onPress={() => addParticipant({ name: input.trim() })}
              style={styles.addButton}
            >
              <HugeiconsIcon
                icon={UserAdd01Icon}
                size={20}
                color={colors.primaryForeground}
              />
            </Button>
          </View>
          <Text style={styles.hint}>{t('groups.participants.searchCopy')}</Text>
          {isSearching ? (
            <Text style={styles.status}>
              {t('groups.participants.searching')}
            </Text>
          ) : null}
          {hasNoResults ? (
            <Text style={styles.status}>
              {t('groups.participants.noSearchResultsManual')}
            </Text>
          ) : null}
          {searchQuery.isError ? (
            <Button variant="ghost" onPress={() => void searchQuery.refetch()}>
              <Text style={styles.status}>{t('common.retry')}</Text>
            </Button>
          ) : null}
          {searchResults.length > 0 ? (
            <View style={styles.list}>
              {searchResults.map((candidate) => (
                <SearchResultRow
                  key={candidate.id}
                  candidate={candidate}
                  onPress={() =>
                    addParticipant({
                      name: candidate.name,
                      userId: candidate.id,
                      username: candidate.username,
                      email: candidate.email,
                    })
                  }
                />
              ))}
            </View>
          ) : null}
          <Text style={styles.hint}>{countLabel}</Text>
          <View style={styles.list}>
            {participants.map((participant) => (
              <AddedParticipantRow
                key={participant.userId ?? participant.name}
                participant={participant}
                onRemove={() =>
                  setParticipants((current) =>
                    current.filter((item) => item !== participant),
                  )
                }
              />
            ))}
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <Button
            variant="outline"
            disabled={createMutation.isPending}
            onPress={() => void createGroup()}
            style={styles.footerButton}
          >
            <Text style={styles.outlineText}>
              {t('groups.participants.skip')}
            </Text>
          </Button>
          <Button
            disabled={createMutation.isPending}
            onPress={() => void createGroup()}
            style={styles.footerButton}
          >
            {createMutation.isPending ? (
              <Spinner color={colors.primaryForeground} />
            ) : (
              <>
                <HugeiconsIcon
                  icon={CirclePlusIcon}
                  size={16}
                  color={colors.primaryForeground}
                />
                <Text style={styles.primaryText}>
                  {t('common.createGroup')}
                </Text>
              </>
            )}
          </Button>
        </View>
      </KeyboardAvoidingView>
      {usernameDialog}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 24, paddingHorizontal: 16 },
  summary: {
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  summaryRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  image: { borderRadius: 18, height: 48, width: 48 },
  summaryBody: { flex: 1, minWidth: 0 },
  groupName: { color: colors.foreground, fontSize: 16, fontWeight: '600' },
  groupType: {
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 0.6,
    marginTop: 4,
    textTransform: 'uppercase',
  },
  imageButton: { borderColor: colors.border },
  label: { color: colors.text, fontSize: 14, fontWeight: '500', marginTop: 8 },
  inputRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    flex: 1,
    fontSize: 14,
    height: 48,
  },
  addButton: { borderRadius: 18 },
  hint: { color: colors.muted, fontSize: 12, marginTop: 12 },
  status: { color: colors.muted, fontSize: 14, marginTop: 12 },
  list: { gap: 8, marginTop: 12 },
  footer: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  footerButton: { flex: 1 },
  outlineText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
});
