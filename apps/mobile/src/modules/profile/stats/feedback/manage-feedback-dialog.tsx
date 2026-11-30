import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { feedbackStatusMeta } from '../../feedback/feedback.types';
import { ProfileDialogContent } from '../../profile-dialog';
import { dialogStyles } from '../../profile-dialog.styles';
import {
  type AdminFeedbackItem,
  feedbackStatuses,
} from './admin-feedback.types';

export function ManageFeedbackDialog({
  item,
  priority,
  isSaving,
  onClose,
  onPriorityChange,
  onStatusChange,
  onSavePriority,
}: {
  item: AdminFeedbackItem | null;
  priority: string;
  isSaving: boolean;
  onClose: () => void;
  onPriorityChange: (value: string) => void;
  onStatusChange: (status: (typeof feedbackStatuses)[number]) => void;
  onSavePriority: () => void;
}) {
  const { t } = useI18n();

  return (
    <Dialog
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.statsPage.manageFeedbackTitle')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.statsPage.manageFeedbackCopy')}
          </DialogDescription>
        </DialogHeader>
        {item ? (
          <>
            <View style={styles.summary}>
              <Text style={styles.summaryTitle}>{item.title}</Text>
              <Text style={styles.summaryMeta}>{item.user.name}</Text>
            </View>
            <View style={styles.group}>
              <Text style={styles.label}>{t('profile.statsPage.status')}</Text>
              <View style={styles.statuses}>
                {feedbackStatuses.map((status) => (
                  <Pressable
                    key={status}
                    accessibilityRole="button"
                    accessibilityState={{ selected: item.status === status }}
                    disabled={isSaving}
                    onPress={() => onStatusChange(status)}
                    style={[
                      styles.status,
                      item.status === status ? styles.statusActive : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        item.status === status ? styles.statusTextActive : null,
                      ]}
                    >
                      {t(feedbackStatusMeta(status).label)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <View style={styles.group}>
              <Text style={styles.label}>
                {t('profile.statsPage.priority')}
              </Text>
              <Input
                value={priority}
                onChangeText={onPriorityChange}
                placeholder={t('profile.statsPage.priorityPlaceholder')}
                style={styles.input}
              />
              <View style={dialogStyles.actions}>
                <Button
                  variant="outline"
                  onPress={() => onPriorityChange(item.priority ?? '')}
                  style={dialogStyles.action}
                >
                  <Text style={dialogStyles.outlineText}>
                    {t('profile.statsPage.restore')}
                  </Text>
                </Button>
                <Button
                  disabled={isSaving}
                  onPress={onSavePriority}
                  style={dialogStyles.action}
                >
                  <Text style={dialogStyles.primaryText}>
                    {isSaving ? t('common.saving') : t('common.saveChanges')}
                  </Text>
                </Button>
              </View>
            </View>
          </>
        ) : null}
      </ProfileDialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  summary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 4,
    padding: 16,
  },
  summaryTitle: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  summaryMeta: { color: colors.muted, fontSize: 12 },
  group: { gap: 8 },
  label: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  statuses: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  status: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusText: { color: '#475569', fontSize: 12, fontWeight: '600' },
  statusTextActive: { color: colors.primaryForeground },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    fontSize: 14,
    height: 48,
  },
});
