import {
  CircleDashedIcon,
  Clock03Icon,
  FolderKanbanIcon,
  Search01Icon,
} from '@hugeicons/core-free-icons';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { FeedbackStatusBadge } from '../../feedback/feedback-status';
import { feedbackCardStyles } from '../../feedback/feedback.styles';
import { feedbackAttachments, formatDate } from '../../feedback/feedback.types';
import { AdminHeader, NoAccessCard, StatTile } from '../stats-ui';
import { statsStyles } from '../stats.styles';
import type { AdminFeedbackItem } from './admin-feedback.types';
import { ManageFeedbackDialog } from './manage-feedback-dialog';

export default function AdminFeedbackScreen() {
  const { replace } = useRouter();
  const { t, locale } = useI18n();
  const { data: session } = authClient.useSession();
  const email = (
    session as { user?: { email?: string | null } } | null
  )?.user?.email
    ?.trim()
    .toLowerCase();
  const allowed = email === 'junior110120@gmail.com';
  const queryClient = useQueryClient();
  const [selectedItem, setSelectedItem] = useState<AdminFeedbackItem | null>(
    null,
  );
  const [priority, setPriority] = useState('');
  const feedbackQuery = useQuery({
    ...api.admin.feedback.queryOptions({ query: { limit: 50 } }),
    enabled: allowed,
  });
  const updateMutation = useMutation({
    ...api.admin.updateFeedback.mutationOptions(),
    onSuccess: async (updated) => {
      await queryClient.invalidateQueries({ queryKey: api.admin.key() });
      setSelectedItem(updated);
      setPriority(updated.priority ?? '');
    },
    onError: () =>
      Alert.alert(
        t('profile.statsPage.updateFeedbackFailed'),
        t('profile.tryAgain'),
      ),
  });
  const items = feedbackQuery.data?.data ?? [];
  const countOf = (status: AdminFeedbackItem['status']) =>
    String(items.filter((item) => item.status === status).length);

  if (!allowed) {
    return (
      <SafeAreaView style={statsStyles.safeArea}>
        <View style={[statsStyles.content, statsStyles.centered]}>
          <NoAccessCard onBack={() => replace('/profile' as never)} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={statsStyles.safeArea}>
      <ScrollView contentContainerStyle={statsStyles.content}>
        <AdminHeader
          title={t('profile.statsPage.feedback')}
          backLabel={t('profile.statsPage.back')}
          onBack={() => replace('/profile/stats' as never)}
        />
        <View style={styles.grid}>
          <StatTile
            variant="mini"
            icon={FolderKanbanIcon}
            label={t('profile.statsPage.total')}
            value={String(items.length)}
          />
          <StatTile
            variant="mini"
            icon={CircleDashedIcon}
            label={t('profile.statsPage.open')}
            value={countOf('OPEN')}
          />
          <StatTile
            variant="mini"
            icon={Search01Icon}
            label={t('profile.statsPage.review')}
            value={countOf('IN_REVIEW')}
          />
          <StatTile
            variant="mini"
            icon={Clock03Icon}
            label={t('profile.statsPage.planned')}
            value={countOf('PLANNED')}
          />
        </View>
        {feedbackQuery.isLoading ? (
          <Spinner color={colors.primary} />
        ) : feedbackQuery.isError ? (
          <View style={feedbackCardStyles.error}>
            <Text style={feedbackCardStyles.errorText}>
              {t('profile.statsPage.loadFeedbackFailed')}
            </Text>
            <Button
              variant="outline"
              size="sm"
              onPress={() => void feedbackQuery.refetch()}
            >
              <Text style={styles.outlineText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : items.length === 0 ? (
          <Text style={feedbackCardStyles.empty}>
            {t('profile.statsPage.emptyFeedback')}
          </Text>
        ) : (
          items.map((item) => (
            <View key={item.id} style={feedbackCardStyles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardCopy}>
                  <Text numberOfLines={1} style={styles.cardTitle}>
                    {item.title}
                  </Text>
                  <Text style={styles.cardMeta}>
                    {item.user.name} · {item.user.email}
                  </Text>
                </View>
                <FeedbackStatusBadge status={item.status} />
              </View>
              <Text style={feedbackCardStyles.description}>
                {item.description}
              </Text>
              <View style={styles.chips}>
                <Text style={[styles.chip, styles.typeChip]}>
                  {t(
                    item.type === 'BUG'
                      ? 'profile.statsPage.bug'
                      : 'profile.statsPage.feature',
                  )}
                </Text>
                {item.priority ? (
                  <Text style={[styles.chip, styles.priorityChip]}>
                    {item.priority}
                  </Text>
                ) : null}
              </View>
              {feedbackAttachments(item.metadata).length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={feedbackCardStyles.attachments}
                >
                  {feedbackAttachments(item.metadata).map((attachment) => (
                    <Image
                      key={attachment.url}
                      source={{ uri: attachment.url }}
                      style={feedbackCardStyles.attachment}
                      contentFit="cover"
                    />
                  ))}
                </ScrollView>
              ) : null}
              <View style={styles.cardFooter}>
                <Text style={feedbackCardStyles.date}>
                  {formatDate(item.createdAt, locale)}
                </Text>
                <Button
                  variant="outline"
                  size="sm"
                  onPress={() => {
                    setSelectedItem(item);
                    setPriority(item.priority ?? '');
                  }}
                >
                  <Text style={styles.outlineText}>
                    {t('profile.statsPage.manage')}
                  </Text>
                </Button>
              </View>
            </View>
          ))
        )}
      </ScrollView>
      <ManageFeedbackDialog
        item={selectedItem}
        priority={priority}
        isSaving={updateMutation.isPending}
        onClose={() => setSelectedItem(null)}
        onPriorityChange={setPriority}
        onStatusChange={(status) => {
          if (!selectedItem) return;
          updateMutation.mutate({
            params: { feedbackId: selectedItem.id },
            payload: { status },
          });
        }}
        onSavePriority={() => {
          if (!selectedItem) return;
          updateMutation.mutate({
            params: { feedbackId: selectedItem.id },
            payload: { priority: priority.trim() || null },
          });
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  cardCopy: { flex: 1, gap: 4, minWidth: 0 },
  cardTitle: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  cardMeta: { color: colors.muted, fontSize: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderRadius: radii.full,
    fontSize: 11,
    fontWeight: '600',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  typeChip: { backgroundColor: colors.surface, color: '#475569' },
  priorityChip: { backgroundColor: '#FFF7ED', color: '#C2410C' },
  cardFooter: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
});
