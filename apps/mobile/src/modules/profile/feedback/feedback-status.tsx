import { StyleSheet } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { radii } from '@/theme';
import { type FeedbackStatus, feedbackStatusMeta } from './feedback.types';

export function FeedbackStatusBadge({ status }: { status: FeedbackStatus }) {
  const { t } = useI18n();
  const statusMeta = feedbackStatusMeta(status);

  return (
    <Text
      style={[
        styles.badge,
        { backgroundColor: statusMeta.background, color: statusMeta.color },
      ]}
    >
      {t(statusMeta.label)}
    </Text>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: radii.full,
    fontSize: 11,
    fontWeight: '600',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
});
