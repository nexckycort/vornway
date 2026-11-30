import { SearchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { Checkbox } from '@/components/ui/checkbox';
import { PageHeader } from '@/components/ui/page-header';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import { GradientFill } from '../components/gradient';
import { PageScreen, SubmitBar } from '../components/page';
import { initials } from '../components/participant-avatar';
import { useExpenseEntryData } from '../hooks/use-expense-entry-data';

const GRADIENTS = [
  ['#FFB09C', '#FF658A', '#FD364B'],
  ['#FFD6A5', '#FF7B9C', '#DE034D'],
  ['#FFD9E5', '#FF8FB1', '#FD407F'],
] as const;

export default function ExpenseEntryScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { from } = useLocalSearchParams<{ from?: 'friends' | 'home' }>();
  const [search, setSearch] = useState('');
  const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);
  const { groupsQuery, spaces, recentFriends } = useExpenseEntryData();
  const normalizedSearch = search.trim().toLowerCase();
  const visibleGroups = spaces.filter((group) =>
    group.name.toLowerCase().includes(normalizedSearch),
  );
  const visibleFriends = recentFriends.filter((friend) =>
    friend.name.toLowerCase().includes(normalizedSearch),
  );

  function toggleFriend(id: string) {
    setSelectedFriendIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }

  function continueWithFriends() {
    const selected = recentFriends.filter((friend) =>
      selectedFriendIds.includes(friend.id),
    );
    router.push({
      pathname: '/expenses/quick-split',
      params: {
        from: from ?? 'home',
        participants: selected.map((friend) => friend.name).join(', '),
        participantData: JSON.stringify(
          selected.map((friend) => ({
            name: friend.name,
            ...(friend.userId ? { userId: friend.userId } : {}),
          })),
        ),
      },
    } as never);
  }

  return (
    <PageScreen>
      <PageHeader
        eyebrow={t('quickSplit.entryStep')}
        title={t('quickSplit.title')}
        onBack={() =>
          router.replace(
            (from === 'friends' ? '/expenses/friends' : '/(tabs)') as never,
          )
        }
      />
      <View style={styles.progressTrack}>
        <View style={styles.progress}>
          <GradientFill
            colors={['#FFC8DA', '#FD407F', '#D000BF']}
            direction="horizontal"
          />
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>{t('quickSplit.entryTitle')}</Text>
        <Text style={styles.description}>
          {t('quickSplit.entryDescription')}
        </Text>
        <View style={styles.search}>
          <HugeiconsIcon icon={SearchIcon} size={16} color={colors.subtle} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('quickSplit.entrySearchPlaceholder')}
            placeholderTextColor={colors.subtle}
            style={styles.searchInput}
          />
        </View>
        <Text style={styles.sectionLabel}>{t('quickSplit.spacesLabel')}</Text>
        <View style={styles.spaces}>
          {groupsQuery.isLoading ? (
            <ActivityIndicator color={colors.primary} />
          ) : null}
          {visibleGroups.map((group) => {
            const personal = group.participantCount <= 1;
            return (
              <Pressable
                key={group.id}
                accessibilityRole="button"
                onPress={() =>
                  router.push(`/groups/${group.id}/add-expense` as never)
                }
                style={({ pressed }) => [
                  styles.card,
                  pressed && styles.pressed,
                ]}
              >
                {group.imageUrl ? (
                  <Image
                    source={{ uri: group.imageUrl }}
                    style={styles.thumb}
                  />
                ) : (
                  <View style={styles.thumb}>
                    <GradientFill
                      colors={GRADIENTS[gradientIndex(group.id)]}
                      direction="vertical"
                    />
                    <Text style={styles.thumbText}>{initials(group.name)}</Text>
                  </View>
                )}
                <View style={styles.copy}>
                  <Text numberOfLines={1} style={styles.name}>
                    {group.name}
                  </Text>
                  <Text style={styles.meta}>
                    {personal
                      ? t('quickSplit.spacesOnlyYou')
                      : t('quickSplit.spacesParticipants', {
                          count: group.participantCount,
                        })}
                  </Text>
                </View>
                <View style={styles.tag}>
                  <Text style={styles.tagText}>
                    {personal
                      ? t('quickSplit.spacesPersonalTag')
                      : t('quickSplit.spacesSharedTag')}
                  </Text>
                </View>
              </Pressable>
            );
          })}
          {!groupsQuery.isLoading && visibleGroups.length === 0 ? (
            <Text style={styles.empty}>{t('quickSplit.spacesEmpty')}</Text>
          ) : null}
        </View>
        <Text style={[styles.sectionLabel, styles.friendsLabel]}>
          {t('quickSplit.friendsSectionLabel')}
        </Text>
        <View style={styles.friends}>
          {visibleFriends.map((friend) => {
            const selected = selectedFriendIds.includes(friend.id);
            return (
              <Pressable
                key={friend.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => toggleFriend(friend.id)}
                style={[
                  styles.card,
                  styles.friendCard,
                  selected && styles.selected,
                ]}
              >
                {friend.image ? (
                  <Image source={{ uri: friend.image }} style={styles.thumb} />
                ) : (
                  <View style={[styles.thumb, styles.friendThumb]}>
                    <Text style={styles.friendInitial}>
                      {initials(friend.name).slice(0, 1)}
                    </Text>
                  </View>
                )}
                <View style={styles.copy}>
                  <Text numberOfLines={1} style={styles.friendName}>
                    {friend.name}
                  </Text>
                  <Text style={styles.friendMeta}>
                    {t('quickSplit.friendsSharedGroups', {
                      count: friend.sharedGroupCount,
                    })}
                  </Text>
                </View>
                <Checkbox
                  value={selected}
                  color={colors.primary}
                  onValueChange={() => toggleFriend(friend.id)}
                />
              </Pressable>
            );
          })}
          {!groupsQuery.isLoading && visibleFriends.length === 0 ? (
            <Text style={styles.empty}>{t('quickSplit.friendsListEmpty')}</Text>
          ) : null}
        </View>
      </ScrollView>
      <SubmitBar>
        <Pressable
          accessibilityRole="button"
          disabled={selectedFriendIds.length === 0}
          onPress={continueWithFriends}
          style={[
            styles.continue,
            selectedFriendIds.length === 0 && styles.disabled,
          ]}
        >
          <Text style={styles.continueText}>
            {t('quickSplit.entryContinue')}
          </Text>
        </Pressable>
      </SubmitBar>
    </PageScreen>
  );
}

function gradientIndex(id: string) {
  return (
    Array.from(id).reduce((total, char) => total + char.charCodeAt(0), 0) %
    GRADIENTS.length
  );
}

const styles = StyleSheet.create({
  progressTrack: { backgroundColor: '#EBEBEB', height: 8, overflow: 'hidden' },
  progress: {
    borderBottomRightRadius: radii.full,
    borderTopRightRadius: radii.full,
    height: '100%',
    overflow: 'hidden',
    width: '30%',
  },
  content: { paddingBottom: 32, paddingHorizontal: 16, paddingTop: 20 },
  heading: {
    color: '#1E1E1E',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 32,
  },
  description: { color: '#626262', fontSize: 16, lineHeight: 24, marginTop: 4 },
  search: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    height: 48,
    marginTop: 20,
    paddingHorizontal: 16,
  },
  searchInput: {
    color: colors.foreground,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
    padding: 0,
  },
  sectionLabel: {
    color: '#626262',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    marginTop: 20,
  },
  friendsLabel: { marginTop: 24 },
  spaces: { gap: 16, marginTop: 16 },
  friends: { gap: 8, marginTop: 16 },
  card: {
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderColor: '#EBEBEB',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  friendCard: { alignItems: 'center' },
  selected: { borderColor: 'rgba(222, 3, 77, 0.3)' },
  pressed: { opacity: 0.85 },
  thumb: {
    alignItems: 'center',
    borderRadius: radii.md,
    height: 44,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 44,
  },
  thumbText: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  friendThumb: { backgroundColor: '#EBEBEB' },
  friendInitial: { color: '#1E1E1E', fontSize: 20, fontWeight: '500' },
  copy: { flex: 1, minWidth: 0 },
  name: { color: '#1E1E1E', fontSize: 16, fontWeight: '600', lineHeight: 24 },
  meta: { color: '#626262', fontSize: 14, lineHeight: 20 },
  friendName: {
    color: '#1E1E1E',
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
  },
  friendMeta: { color: '#797979', fontSize: 14, lineHeight: 20 },
  tag: {
    backgroundColor: '#FFF0F2',
    borderColor: '#FFE2E7',
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  tagText: { color: colors.primary, fontSize: 14, fontWeight: '500' },
  empty: {
    borderColor: colors.border,
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 1,
    color: colors.muted,
    fontSize: 14,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  continue: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
  },
  continueText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
  disabled: { opacity: 0.5 },
});
