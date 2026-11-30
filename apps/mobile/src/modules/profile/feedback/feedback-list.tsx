import { Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { FeedbackStatusBadge } from './feedback-status';
import { feedbackCardStyles } from './feedback.styles';
import {
  type FeedbackItem,
  feedbackAttachments,
  formatDate,
} from './feedback.types';

export function FeedbackList({
  items,
  isLoading,
  isError,
  emptyCopy,
  onRetry,
  onDelete,
}: {
  items: FeedbackItem[];
  isLoading: boolean;
  isError: boolean;
  emptyCopy: string;
  onRetry: () => void;
  onDelete: (item: FeedbackItem) => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <Text style={styles.title}>{t('profile.feedback.submissions')}</Text>
        <Text style={styles.copy}>{t('profile.feedback.submissionsCopy')}</Text>
      </View>
      {isLoading ? (
        <Spinner color={colors.primary} />
      ) : isError ? (
        <View style={styles.error}>
          <Text style={styles.errorText}>
            {t('profile.feedback.loadFailed')}
          </Text>
          <Button variant="outline" size="sm" onPress={onRetry}>
            <Text style={styles.retryText}>{t('common.retry')}</Text>
          </Button>
        </View>
      ) : items.length === 0 ? (
        <Text style={styles.empty}>{emptyCopy}</Text>
      ) : (
        items.map((item) => (
          <FeedbackCard key={item.id} item={item} onDelete={onDelete} />
        ))
      )}
    </View>
  );
}

function FeedbackCard({
  item,
  onDelete,
}: {
  item: FeedbackItem;
  onDelete: (item: FeedbackItem) => void;
}) {
  const { t, locale } = useI18n();
  const attachments = feedbackAttachments(item.metadata);

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <View style={styles.cardCopy}>
          <Text numberOfLines={1} style={styles.cardTitle}>
            {item.title}
          </Text>
          <Text style={styles.cardType}>
            {t(
              item.type === 'BUG'
                ? 'profile.feedback.bugReported'
                : 'profile.feedback.featureRequested',
            )}
          </Text>
        </View>
        <View style={styles.cardActions}>
          <FeedbackStatusBadge status={item.status} />
          <Pressable
            accessibilityLabel={t('profile.feedback.removeReportAria')}
            accessibilityRole="button"
            onPress={() => onDelete(item)}
            style={styles.delete}
          >
            <HugeiconsIcon icon={Delete02Icon} size={16} color={colors.muted} />
          </Pressable>
        </View>
      </View>
      <Text style={styles.description}>{item.description}</Text>
      {attachments.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.attachments}
        >
          {attachments.map((image) => (
            <Image
              key={image.url}
              source={{ uri: image.url }}
              style={styles.attachment}
            />
          ))}
        </ScrollView>
      ) : null}
      <Text style={styles.date}>{formatDate(item.createdAt, locale)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  ...feedbackCardStyles,
  container: { gap: 12 },
  intro: { gap: 4 },
  title: { color: colors.foreground, fontSize: 18, fontWeight: '600' },
  copy: { color: colors.muted, fontSize: 14 },
  retryText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  cardTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  cardCopy: { flex: 1, gap: 4, minWidth: 0 },
  cardTitle: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  cardType: { color: colors.muted, fontSize: 12 },
  cardActions: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  delete: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
});
