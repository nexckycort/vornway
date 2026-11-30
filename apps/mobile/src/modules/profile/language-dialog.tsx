import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { type AppLocale, languages, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ProfileDialogContent } from './profile-dialog';
import { dialogStyles } from './profile-dialog.styles';

export function LanguageDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t, locale, setLocale } = useI18n();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.localeDrawerTitle')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.localeDrawerCopy')}
          </DialogDescription>
        </DialogHeader>
        <View style={styles.options}>
          {(Object.entries(languages) as [AppLocale, string][]).map(
            ([value, label]) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityState={{ selected: locale === value }}
                onPress={() => {
                  void setLocale(value).then(() => onOpenChange(false));
                }}
                style={[styles.option, locale === value ? styles.active : null]}
              >
                <View>
                  <Text
                    style={[
                      styles.label,
                      locale === value ? styles.activeText : null,
                    ]}
                  >
                    {label}
                  </Text>
                  {locale === value ? (
                    <Text style={styles.selected}>
                      {t('profile.selectedLanguage')}
                    </Text>
                  ) : null}
                </View>
                <HugeiconsIcon
                  icon={ChevronRightIcon}
                  size={16}
                  color={locale === value ? colors.primary : colors.foreground}
                />
              </Pressable>
            ),
          )}
        </View>
      </ProfileDialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  options: { gap: 8 },
  option: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  active: {
    backgroundColor: 'rgba(222, 3, 77, 0.05)',
    borderColor: colors.primary,
  },
  label: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  activeText: { color: colors.primary },
  selected: { color: colors.primary, fontSize: 12 },
});
