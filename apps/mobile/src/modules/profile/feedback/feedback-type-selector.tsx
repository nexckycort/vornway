import {
  AlertCircleIcon,
  BulbIcon,
  CheckIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import type { FeedbackType } from './feedback.types';

const options = [
  {
    value: 'BUG',
    icon: AlertCircleIcon,
    title: 'profile.reportBug',
    subtitle: 'profile.feedback.bugSubtitle',
  },
  {
    value: 'FEATURE_REQUEST',
    icon: BulbIcon,
    title: 'profile.requestFeature',
    subtitle: 'profile.feedback.featureSubtitle',
  },
] as const;

export function FeedbackTypeSelector({
  value,
  onChange,
}: {
  value: FeedbackType;
  onChange: (value: FeedbackType) => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <View style={styles.intro}>
        <Text style={styles.title}>{t('profile.feedback.selectorTitle')}</Text>
        <Text style={styles.copy}>{t('profile.feedback.selectorCopy')}</Text>
      </View>
      {options.map((option) => (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityState={{ checked: option.value === value }}
          onPress={() => onChange(option.value)}
          style={[
            styles.option,
            option.value === value ? styles.optionActive : null,
          ]}
        >
          <View
            style={[
              styles.icon,
              option.value === value ? styles.iconActive : null,
            ]}
          >
            <HugeiconsIcon
              icon={option.icon}
              size={20}
              color={
                option.value === value ? colors.primaryForeground : '#475569'
              }
            />
          </View>
          <View style={styles.optionCopy}>
            <View style={styles.optionTitleRow}>
              <Text style={styles.optionTitle}>{t(option.title)}</Text>
              {option.value === value ? (
                <View style={styles.check}>
                  <HugeiconsIcon
                    icon={CheckIcon}
                    size={12}
                    color={colors.primaryForeground}
                  />
                </View>
              ) : null}
            </View>
            <Text style={styles.optionSubtitle}>{t(option.subtitle)}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  intro: { gap: 4 },
  title: { color: colors.foreground, fontSize: 24, fontWeight: '600' },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 24 },
  option: {
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii['3xl'],
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  optionActive: {
    backgroundColor: 'rgba(222, 3, 77, 0.05)',
    borderColor: colors.primary,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  iconActive: { backgroundColor: colors.primary },
  optionCopy: { flex: 1, gap: 4, minWidth: 0 },
  optionTitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  optionTitle: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  optionSubtitle: { color: colors.muted, fontSize: 14 },
  check: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
});
