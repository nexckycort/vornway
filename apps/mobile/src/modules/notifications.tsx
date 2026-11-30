import {
  Add01Icon,
  BellRingIcon,
  ChevronLeftIcon,
  Refresh01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiSuccess } from '@vornway/api-client';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { memo, useEffect } from 'react';
import { Pressable, SectionList, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

type Notification = ApiSuccess<'notifications', 'list'>['data'][number];
type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;

export default function NotificationsScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const notificationsQuery = useInfiniteQuery(
    api.notifications.list.infiniteQueryOptions({ query: { limit: 50 } }),
  );
  useEffect(
    () => () => {
      void api.notifications.readAll.request().finally(() => {
        void queryClient.invalidateQueries({
          queryKey: api.notifications.key(),
        });
        void queryClient.invalidateQueries({ queryKey: ['home-summary'] });
      });
    },
    [queryClient],
  );
  const items =
    notificationsQuery.data?.pages.flatMap((page) => page.data) ?? [];
  const sections = groupNotifications(items, t);
  const openNotification = (url: string) => {
    if (url) router.push(url as never);
  };
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Button
          variant="outline"
          size="icon"
          accessibilityLabel={t('common.back')}
          onPress={() => router.replace('/(tabs)' as never)}
        >
          <HugeiconsIcon
            icon={ChevronLeftIcon}
            size={24}
            color={colors.heading}
          />
        </Button>
        <Text numberOfLines={1} style={styles.headerTitle}>
          {t('notifications.title')}
        </Text>
        <View style={styles.headerSpacer} />
      </View>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={styles.content}
        onEndReachedThreshold={0.5}
        onEndReached={() => {
          if (
            notificationsQuery.hasNextPage &&
            !notificationsQuery.isFetchingNextPage
          )
            void notificationsQuery.fetchNextPage();
        }}
        renderSectionHeader={({ section }) => (
          <Text style={styles.groupTitle}>{section.label}</Text>
        )}
        renderItem={({ item, index }) => (
          <NotificationRow
            item={item}
            first={index === 0}
            relativeTime={relativeDate(item.createdAt, t)}
            onOpen={openNotification}
          />
        )}
        ListEmptyComponent={
          notificationsQuery.isLoading ? (
            <Text style={styles.loading}>{t('notifications.loading')}</Text>
          ) : notificationsQuery.isError ? (
            <View style={styles.error}>
              <Text style={styles.errorText}>
                {t('notifications.loadFailed')}
              </Text>
              <Button
                variant="outline"
                size="sm"
                onPress={() => void notificationsQuery.refetch()}
              >
                <Text style={styles.retryText}>{t('common.retry')}</Text>
              </Button>
            </View>
          ) : (
            <View style={styles.empty}>
              <View style={styles.emptyIcon}>
                <HugeiconsIcon icon={BellRingIcon} size={24} color={accent} />
              </View>
              <Text style={styles.emptyTitle}>
                {t('notifications.emptyTitle')}
              </Text>
              <Text style={styles.emptyCopy}>
                {t('notifications.emptyCopy')}
              </Text>
            </View>
          )
        }
        ListFooterComponent={
          notificationsQuery.isFetchingNextPage ? (
            <Text style={styles.loading}>{t('notifications.loading')}</Text>
          ) : undefined
        }
      />
    </SafeAreaView>
  );
}

const NotificationRow = memo(function NotificationRow({
  item,
  first,
  relativeTime,
  onOpen,
}: {
  item: Notification;
  first: boolean;
  relativeTime: string;
  onOpen: (url: string) => void;
}) {
  return (
    <Pressable
      onPress={() => onOpen(item.url)}
      style={({ pressed }) => [
        styles.row,
        first && styles.rowFirst,
        pressed && styles.rowPressed,
      ]}
    >
      {item.actorImage ? (
        <Image
          source={{ uri: item.actorImage }}
          style={styles.avatar}
          contentFit="cover"
        />
      ) : (
        <View style={[styles.avatar, styles.glyph]}>
          <HugeiconsIcon
            icon={item.type === 'expense.created' ? Add01Icon : Refresh01Icon}
            size={20}
            color={accent}
          />
        </View>
      )}
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <View style={styles.rowCopy}>
            <Text numberOfLines={1} style={styles.title}>
              {item.title}
            </Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
          {item.readAt ? null : <View style={styles.dot} />}
        </View>
        <Text style={styles.date}>{relativeTime}</Text>
      </View>
    </Pressable>
  );
});

function relativeDate(value: string, t: Translate) {
  const minutes = Math.floor(
    Math.max(0, Date.now() - new Date(value).getTime()) / 60000,
  );
  if (minutes < 60)
    return t('notifications.minutesAgo', { count: Math.max(1, minutes) });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('notifications.hoursAgo', { count: hours });
  return new Date(value).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function groupNotifications(items: Notification[], t: Translate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const monthAgo = new Date();
  monthAgo.setMonth(monthAgo.getMonth() - 1);
  return [
    {
      label: t('notifications.today'),
      data: items.filter((item) => new Date(item.createdAt) >= today),
    },
    {
      label: t('notifications.thisMonth'),
      data: items.filter((item) => {
        const date = new Date(item.createdAt);
        return date < today && date >= monthAgo;
      }),
    },
    {
      label: t('notifications.oneMonthAgo'),
      data: items.filter((item) => new Date(item.createdAt) < monthAgo),
    },
  ].filter((group) => group.data.length > 0);
}

const accent = '#FF4D6A';
const rowDivider = '#ECECEC';

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  headerTitle: {
    color: colors.foreground,
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '500',
    paddingHorizontal: 8,
  },
  headerSpacer: { height: 44, width: 44 },
  content: {
    flexGrow: 1,
    paddingBottom: 152,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  groupTitle: {
    color: '#555555',
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
    paddingBottom: 12,
    paddingHorizontal: 12,
    paddingTop: 16,
  },
  row: {
    alignItems: 'flex-start',
    borderBottomColor: rowDivider,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  rowFirst: { borderTopColor: rowDivider, borderTopWidth: 1 },
  rowPressed: { backgroundColor: '#F6F6F6' },
  avatar: { borderRadius: 24, height: 48, width: 48 },
  glyph: {
    alignItems: 'center',
    backgroundColor: '#FFF1F5',
    justifyContent: 'center',
  },
  rowBody: { flex: 1, minWidth: 0 },
  rowTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  rowCopy: { flexShrink: 1, minWidth: 0 },
  title: {
    color: '#202124',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  body: { color: '#555555', fontSize: 14, lineHeight: 20, marginTop: 4 },
  dot: {
    backgroundColor: '#EF4444',
    borderRadius: 5,
    height: 10,
    marginTop: 16,
    width: 10,
  },
  date: { color: '#9CA3AF', fontSize: 12, marginTop: 8 },
  loading: {
    color: colors.muted,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 24,
  },
  error: {
    alignItems: 'flex-start',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    gap: 10,
    marginHorizontal: 12,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  retryText: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  empty: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  emptyIcon: {
    alignItems: 'center',
    backgroundColor: '#FFF1F5',
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: 12,
    width: 56,
  },
  emptyTitle: {
    color: '#202124',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    textAlign: 'center',
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    maxWidth: 260,
    textAlign: 'center',
  },
});
