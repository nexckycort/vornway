import { ArrowLeftIcon, BarChartIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { sectionStyle } from '../profile.styles';

export function AdminHeader({
  title,
  backLabel,
  onBack,
}: {
  title: string;
  backLabel: string;
  onBack: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.eyebrow}>{t('profile.statsPage.admin')}</Text>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Button
        accessibilityLabel={backLabel}
        onPress={onBack}
        size="icon-sm"
        variant="outline"
      >
        <HugeiconsIcon
          icon={ArrowLeftIcon}
          size={16}
          color={colors.foreground}
        />
      </Button>
    </View>
  );
}

export function NoAccessCard({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();

  return (
    <View style={styles.card}>
      <View style={styles.iconTile}>
        <HugeiconsIcon icon={BarChartIcon} size={20} color={colors.primary} />
      </View>
      <Text style={styles.noAccessTitle}>{t('profile.statsPage.title')}</Text>
      <Text style={styles.copy}>{t('profile.statsPage.noAccess')}</Text>
      <Button onPress={onBack} size="lg" style={styles.noAccessButton}>
        <HugeiconsIcon
          icon={ArrowLeftIcon}
          size={16}
          color={colors.primaryForeground}
        />
        <Text style={styles.buttonText}>
          {t('profile.statsPage.backToProfile')}
        </Text>
      </Button>
    </View>
  );
}

export function StatTile({
  icon,
  label,
  value,
  variant = 'summary',
}: {
  icon: IconSvgElement;
  label: string;
  value: string;
  variant?: 'summary' | 'mini';
}) {
  const isMini = variant === 'mini';

  return (
    <View style={[styles.statTile, isMini ? styles.miniTile : null]}>
      <View style={[styles.iconTile, isMini ? styles.miniIcon : null]}>
        <HugeiconsIcon
          icon={icon}
          size={isMini ? 16 : 20}
          color={colors.primary}
        />
      </View>
      <Text style={[styles.statLabel, isMini ? styles.miniLabel : null]}>
        {label}
      </Text>
      <Text style={[styles.statValue, isMini ? styles.miniValue : null]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  eyebrow: {
    color: colors.subtle,
    fontSize: 12,
    letterSpacing: 2.6,
    textTransform: 'uppercase',
  },
  title: {
    color: colors.foreground,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 36,
    marginTop: 8,
  },
  card: { ...sectionStyle, padding: 20 },
  iconTile: {
    alignItems: 'center',
    backgroundColor: 'rgba(222, 3, 77, 0.1)',
    borderRadius: radii['2xl'],
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  noAccessTitle: {
    color: colors.foreground,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
    marginTop: 16,
  },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 24, marginTop: 8 },
  noAccessButton: { marginTop: 20 },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
  statTile: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['3xl'],
    borderWidth: 1,
    flex: 1,
    padding: 16,
  },
  miniTile: {
    ...sectionStyle,
    borderRadius: radii['3xl'],
    flexBasis: '45%',
    flexGrow: 1,
  },
  miniIcon: { height: 36, width: 36 },
  miniLabel: { marginTop: 12 },
  miniValue: { fontSize: 24, lineHeight: 32 },
  statLabel: {
    color: colors.subtle,
    fontSize: 12,
    letterSpacing: 2.2,
    marginTop: 16,
    textTransform: 'uppercase',
  },
  statValue: {
    color: colors.foreground,
    fontSize: 30,
    fontWeight: '600',
    lineHeight: 36,
    marginTop: 4,
  },
});
