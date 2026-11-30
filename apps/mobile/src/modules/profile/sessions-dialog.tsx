import {
  CalendarClockIcon,
  LaptopIcon,
  SmartPhone01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { authClient } from '@/lib/auth-client';
import { type AppLocale, type MessageKey, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ProfileDialogContent } from './profile-dialog';
import { dialogStyles } from './profile-dialog.styles';
import type { ProfileSession } from './profile.types';

export function SessionsDialog({
  open,
  onOpenChange,
  currentSessionToken,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentSessionToken?: string | null;
}) {
  const { t, locale } = useI18n();
  const queryClient = useQueryClient();
  const [revokingSession, setRevokingSession] = useState<string | null>(null);
  const sessionsQuery = useQuery({
    queryKey: ['profile-sessions'],
    enabled: open,
    queryFn: async () => {
      const response = await authClient.listSessions();
      if (response.error) throw new Error('sessions_load_failed');
      return (response.data ?? []) as ProfileSession[];
    },
  });
  const items = sessionsQuery.data ?? [];

  function revokeRemoteSession(item: ProfileSession) {
    Alert.alert(
      t('profile.revokeSessionTitle'),
      t('profile.revokeSessionCopy'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.logout'),
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setRevokingSession(item.id);
              const response = await authClient.revokeSession({
                token: item.token,
              });
              setRevokingSession(null);

              if (response.error) {
                Alert.alert(
                  t('profile.sessionRemoveFailed'),
                  t('profile.tryAgain'),
                );
                return;
              }

              await queryClient.invalidateQueries({
                queryKey: ['profile-sessions'],
              });
            })();
          },
        },
      ],
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.sessionsTitle')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.sessionsCopy')}
          </DialogDescription>
        </DialogHeader>
        <ScrollView
          style={styles.list}
          contentContainerStyle={styles.listContent}
        >
          {sessionsQuery.isLoading ? (
            <Spinner color={colors.primary} />
          ) : sessionsQuery.isError ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {t('profile.sessionsLoadFailed')}
              </Text>
              <Button onPress={() => void sessionsQuery.refetch()}>
                <Text style={dialogStyles.primaryText}>
                  {t('common.retry')}
                </Text>
              </Button>
            </View>
          ) : items.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>{t('profile.noSessions')}</Text>
            </View>
          ) : (
            items.map((item) => (
              <View key={item.id} style={styles.item}>
                <View style={styles.itemRow}>
                  <View style={styles.itemIcon}>
                    <HugeiconsIcon
                      icon={
                        isMobileSession(item.userAgent)
                          ? SmartPhone01Icon
                          : LaptopIcon
                      }
                      size={16}
                      color={colors.foreground}
                    />
                  </View>
                  <View style={styles.itemCopy}>
                    <View style={styles.itemTitleRow}>
                      <Text numberOfLines={1} style={styles.itemTitle}>
                        {t(describeSession(item.userAgent))}
                      </Text>
                      {item.token === currentSessionToken ? (
                        <Text style={styles.currentBadge}>
                          {t('profile.currentSession')}
                        </Text>
                      ) : null}
                    </View>
                    <View style={styles.itemMetaRow}>
                      <HugeiconsIcon
                        icon={CalendarClockIcon}
                        size={14}
                        color={colors.muted}
                      />
                      <Text style={styles.itemMeta}>
                        {t('profile.startedAt', {
                          value: formatDateTime(
                            item.createdAt,
                            locale,
                            t('profile.unknownDate'),
                          ),
                        })}
                      </Text>
                    </View>
                    <Text style={styles.itemMeta}>
                      {t('profile.expiresAt', {
                        value: formatDateTime(
                          item.expiresAt,
                          locale,
                          t('profile.unknownDate'),
                        ),
                      })}
                    </Text>
                  </View>
                </View>
                <View style={styles.itemFooter}>
                  <Text numberOfLines={1} style={styles.userAgent}>
                    {item.userAgent ?? t('profile.unknownDeviceInfo')}
                  </Text>
                  {item.token !== currentSessionToken ? (
                    <Button
                      disabled={revokingSession === item.id}
                      onPress={() => revokeRemoteSession(item)}
                      variant="destructive"
                      size="sm"
                    >
                      <Text style={styles.revokeText}>
                        {revokingSession === item.id
                          ? t('profile.closingSession')
                          : t('common.delete')}
                      </Text>
                    </Button>
                  ) : null}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </ProfileDialogContent>
    </Dialog>
  );
}

function describeSession(userAgent: string | null): MessageKey {
  if (!userAgent) return 'profile.deviceUnknown';
  const normalized = userAgent.toLowerCase();
  if (normalized.includes('iphone') || normalized.includes('android')) {
    return 'profile.mobileDevice';
  }
  if (normalized.includes('ipad') || normalized.includes('tablet')) {
    return 'profile.tablet';
  }
  return 'profile.desktop';
}

function isMobileSession(userAgent: string | null) {
  if (!userAgent) return false;
  const normalized = userAgent.toLowerCase();
  return ['iphone', 'android', 'mobile'].some((token) =>
    normalized.includes(token),
  );
}

function formatDateTime(value: string, locale: AppLocale, fallback: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return fallback;
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'es-CO', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  listContent: { gap: 12 },
  empty: {
    backgroundColor: colors.surface,
    borderColor: '#CBD5E1',
    borderRadius: radii['2xl'],
    borderStyle: 'dashed',
    borderWidth: 1,
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  emptyText: { color: colors.muted, fontSize: 14 },
  item: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 16,
    padding: 16,
  },
  itemRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 12 },
  itemIcon: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii['2xl'],
    boxShadow: '0 6px 18px rgba(15, 23, 42, 0.06)',
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  itemCopy: { flex: 1, gap: 4, minWidth: 0 },
  itemTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  itemTitle: {
    color: colors.foreground,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  currentBadge: {
    backgroundColor: '#ECFDF5',
    borderRadius: radii.full,
    color: '#047857',
    fontSize: 12,
    fontWeight: '500',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  itemMetaRow: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  itemMeta: { color: colors.muted, fontSize: 12 },
  itemFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  userAgent: { color: colors.subtle, flex: 1, fontSize: 12, minWidth: 0 },
  revokeText: { color: colors.destructive, fontSize: 14, fontWeight: '500' },
});
