import { StyleSheet, View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export function UsernameField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.container}>
      <Text style={styles.preview}>
        {t('profile.usernamePreview')}{' '}
        <Text style={styles.previewValue}>
          @{value || t('profile.usernamePlaceholder')}
        </Text>
      </Text>
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>{t('profile.username')}</Text>
        <View style={styles.field}>
          <Text style={styles.prefix}>@</Text>
          <Input
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus
            maxLength={24}
            onChangeText={(next) =>
              onChangeText(next.toLowerCase().replace(/[^a-z0-9._]/g, ''))
            }
            placeholder={t('profile.usernamePlaceholder')}
            style={styles.input}
            value={value}
          />
        </View>
        <Text style={styles.rules}>{t('profile.usernameRules')}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  preview: {
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    color: '#475569',
    fontSize: 14,
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  previewValue: { fontWeight: '600' },
  fieldGroup: { gap: 8 },
  label: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  field: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    height: 48,
    paddingHorizontal: 16,
  },
  prefix: { color: colors.muted, fontSize: 14, marginRight: 4 },
  input: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    flex: 1,
    fontSize: 14,
    height: 46,
    paddingHorizontal: 0,
  },
  rules: { color: colors.muted, fontSize: 12, lineHeight: 16 },
});
