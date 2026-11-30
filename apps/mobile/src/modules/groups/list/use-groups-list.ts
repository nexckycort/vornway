import {
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useEffect } from 'react';
import { api } from '@/lib/api';
import {
  type CachedGroup,
  cacheGroups,
  readCachedGroups,
} from '@/lib/groups-list-cache';
import { getPendingGroups, syncPendingGroups } from '@/lib/offline-group-queue';
import { filterCachedGroups, type GroupFilter } from './group-trips';

export function useGroupsList(search: string, filter: GroupFilter) {
  const queryClient = useQueryClient();
  const pendingGroupsQuery = useQuery({
    queryKey: ['offline-pending-groups'],
    queryFn: getPendingGroups,
  });
  const cachedGroupsQuery = useQuery({
    queryKey: ['cached-groups-list'],
    queryFn: readCachedGroups,
    staleTime: Number.POSITIVE_INFINITY,
  });
  useEffect(() => {
    void syncPendingGroups().then(() => {
      void queryClient.invalidateQueries({
        queryKey: ['offline-pending-groups'],
      });
      void queryClient.invalidateQueries({ queryKey: api.groups.list.key() });
    });
  }, [queryClient]);
  const groupsQuery = useInfiniteQuery(
    api.groups.list.infiniteQueryOptions({
      query: {
        limit: 50,
        filter,
        ...(search.trim() ? { search: search.trim() } : {}),
      },
    }),
  );
  const pages = groupsQuery.data?.pages;
  useEffect(() => {
    const loaded = pages?.flatMap((page) => page.data) ?? [];
    if (loaded.length === 0) return;
    void cacheGroups(loaded).catch(() => undefined);
    queryClient.setQueryData<CachedGroup[]>(
      ['cached-groups-list'],
      (current = []) => {
        const merged = new Map(current.map((group) => [group.id, group]));
        for (const group of loaded) merged.set(group.id, group);
        return [...merged.values()];
      },
    );
  }, [pages, queryClient]);
  const groups = pages?.flatMap((page) => page.data) ?? [];
  const visibleGroups: CachedGroup[] = groupsQuery.data
    ? groups
    : filterCachedGroups(cachedGroupsQuery.data ?? [], search, filter);
  const visiblePendingGroups =
    filter === 'all' || filter === 'noDebt'
      ? (pendingGroupsQuery.data ?? []).filter((group) => {
          const normalizedSearch = search.trim().toLocaleLowerCase('es-CO');
          return (
            !normalizedSearch ||
            group.payload.name
              .toLocaleLowerCase('es-CO')
              .includes(normalizedSearch)
          );
        })
      : [];
  const totalGroups =
    groupsQuery.data?.pages[0]?.pagination.total ?? visibleGroups.length;
  const hasLocalGroups =
    visibleGroups.length > 0 || visiblePendingGroups.length > 0;
  return {
    groupsQuery,
    visibleGroups,
    visiblePendingGroups,
    totalGroups,
    hasLocalGroups,
  };
}
