import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import type { PendingGroup } from '@/lib/offline-group-queue';
import { TripCard } from '@/modules/home/components/trip-card';
import { colors } from '@/theme';
import {
  GroupCardSkeleton,
  GroupsEmptyState,
  GroupsErrorNotice,
  PendingGroupCard,
} from './list/group-list-cards';
import {
  buildTripSections,
  type GroupFilter,
  type GroupTrip,
  toTrip,
} from './list/group-trips';
import { GroupsHeader } from './list/groups-header';
import { useGroupsList } from './list/use-groups-list';

type GroupRow =
  | { type: 'section'; key: string; title: string }
  | { type: 'pending'; key: string; pending: PendingGroup }
  | { type: 'trip'; key: string; trip: GroupTrip };

export default function GroupsScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<GroupFilter>('all');
  const {
    groupsQuery,
    visibleGroups,
    visiblePendingGroups,
    totalGroups,
    hasLocalGroups,
  } = useGroupsList(search, filter);
  const trips = visibleGroups.map((group) => toTrip(group, t));
  const rows: GroupRow[] = [
    ...(visiblePendingGroups.length > 0
      ? [
          {
            type: 'section' as const,
            key: 'section-pending',
            title: t('groups.pendingSync'),
          },
          ...visiblePendingGroups.map((pending) => ({
            type: 'pending' as const,
            key: `pending-${pending.id}`,
            pending,
          })),
        ]
      : []),
    ...buildTripSections(trips).flatMap((section) => [
      {
        type: 'section' as const,
        key: `section-${section.title}`,
        title: t(section.title),
      },
      ...section.trips.map((trip) => ({
        type: 'trip' as const,
        key: trip.id,
        trip,
      })),
    ]),
  ];
  const openNewGroup = () =>
    router.push({
      pathname: '/groups/new',
      params: { from: 'groups' },
    } as never);
  const renderRow = ({ item }: { item: GroupRow }) => {
    if (item.type === 'section') {
      return <Text style={styles.sectionTitle}>{item.title}</Text>;
    }
    if (item.type === 'pending') {
      return (
        <View style={styles.card}>
          <PendingGroupCard
            name={item.pending.payload.name}
            onPress={() => router.push(`/groups/${item.pending.id}` as never)}
          />
        </View>
      );
    }
    return (
      <View style={styles.card}>
        <TripCard
          trip={item.trip}
          onPress={() => router.push(`/groups/${item.trip.id}` as never)}
        />
      </View>
    );
  };

  return (
    <Screen>
      <FlatList
        data={rows}
        keyExtractor={(item) => item.key}
        renderItem={renderRow}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={groupsQuery.isRefetching}
            onRefresh={() => void groupsQuery.refetch()}
            tintColor={colors.primary}
          />
        }
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (groupsQuery.hasNextPage && !groupsQuery.isFetchingNextPage) {
            void groupsQuery.fetchNextPage();
          }
        }}
        ListHeaderComponent={
          <GroupsHeader
            search={search}
            onSearchChange={setSearch}
            filter={filter}
            onFilterChange={setFilter}
            totalLabel={
              groupsQuery.isLoading
                ? t('groups.loadingGroups')
                : t('groups.totalGroups', { count: totalGroups })
            }
            visibleCount={trips.length}
            onCreate={openNewGroup}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            {groupsQuery.isLoading ? (
              <View style={styles.skeletons}>
                <GroupCardSkeleton />
                <GroupCardSkeleton />
                <GroupCardSkeleton />
              </View>
            ) : groupsQuery.isError && !hasLocalGroups ? (
              <GroupsErrorNotice onRetry={() => void groupsQuery.refetch()} />
            ) : (
              <GroupsEmptyState onCreate={openNewGroup} />
            )}
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {groupsQuery.isFetchingNextPage ? (
              <Text style={styles.loadingMore}>{t('groups.loadingMore')}</Text>
            ) : groupsQuery.data &&
              !groupsQuery.hasNextPage &&
              visibleGroups.length > 0 ? (
              <Text style={styles.noMore}>{t('groups.noMore')}</Text>
            ) : null}
          </View>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 152, paddingHorizontal: 16, paddingTop: 24 },
  sectionTitle: {
    color: '#475569',
    fontSize: 14,
    fontWeight: '500',
    paddingTop: 20,
  },
  card: { marginTop: 16 },
  empty: { marginTop: 20 },
  skeletons: { gap: 16 },
  footer: { marginTop: 32 },
  loadingMore: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  noMore: { color: colors.subtle, fontSize: 14, textAlign: 'center' },
});
