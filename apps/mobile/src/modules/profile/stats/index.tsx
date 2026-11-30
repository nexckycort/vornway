import {
  Alert02Icon,
  FolderKanbanIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { feedbackCardStyles } from '../feedback/feedback.styles';
import { sectionStyle } from '../profile.styles';
import { AdminHeader, NoAccessCard, StatTile } from './stats-ui';
import { statsStyles } from './stats.styles';

export default function StatsScreen() {
  const { push, replace } = useRouter();
  const { t } = useI18n();
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const email = (
    session as { user?: { email?: string | null } } | null
  )?.user?.email
    ?.trim()
    .toLowerCase();
  const allowed = email === 'junior110120@gmail.com';
  const statsQuery = useQuery({
    ...api.admin.stats.queryOptions(),
    enabled: allowed,
  });
  const backToProfile = () => replace('/profile' as never);

  if (sessionPending || !allowed) {
    return (
      <SafeAreaView style={statsStyles.safeArea}>
        <View style={[statsStyles.content, statsStyles.centered]}>
          {sessionPending ? (
            <Spinner color={colors.primary} />
          ) : (
            <NoAccessCard onBack={backToProfile} />
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={statsStyles.safeArea}>
      <ScrollView contentContainerStyle={statsStyles.content}>
        <AdminHeader
          title={t('profile.statsPage.title')}
          backLabel={t('profile.statsPage.backAria')}
          onBack={backToProfile}
        />
        <View style={styles.section}>
          <Text style={styles.copy}>{t('profile.statsPage.summaryCopy')}</Text>
          {statsQuery.isLoading ? (
            <Spinner color={colors.primary} />
          ) : statsQuery.isError ? (
            <View style={feedbackCardStyles.error}>
              <Text style={feedbackCardStyles.errorText}>
                {t('profile.statsPage.loadMetricsFailed')}
              </Text>
              <Button
                variant="outline"
                size="sm"
                onPress={() => void statsQuery.refetch()}
              >
                <Text style={styles.outlineText}>{t('common.retry')}</Text>
              </Button>
            </View>
          ) : (
            <View style={styles.grid}>
              <StatTile
                icon={UserGroupIcon}
                label={t('profile.statsPage.users')}
                value={formatNumber(statsQuery.data?.totalUsers ?? 0)}
              />
              <StatTile
                icon={FolderKanbanIcon}
                label={t('profile.statsPage.groups')}
                value={formatNumber(statsQuery.data?.totalGroups ?? 0)}
              />
            </View>
          )}
        </View>
        <View style={styles.section}>
          <View style={styles.feedbackTop}>
            <View style={styles.feedbackCopy}>
              <Text style={styles.feedbackTitle}>
                {t('profile.statsPage.feedback')}
              </Text>
              <Text style={styles.copy}>
                {t('profile.statsPage.feedbackCopy')}
              </Text>
            </View>
            <View style={styles.iconTile}>
              <HugeiconsIcon
                icon={Alert02Icon}
                size={20}
                color={colors.primary}
              />
            </View>
          </View>
          <Button
            size="lg"
            onPress={() => push('/profile/stats/feedback' as never)}
          >
            <Text style={styles.buttonText}>
              {t('profile.statsPage.openFeedbackInbox')}
            </Text>
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const numberFormat = new Intl.NumberFormat('es-CO');
const formatNumber = (value: number) => numberFormat.format(value);

const styles = StyleSheet.create({
  section: { ...sectionStyle, gap: 16, padding: 16 },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 24 },
  grid: { flexDirection: 'row', gap: 12 },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
  feedbackTop: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  feedbackCopy: { flex: 1, gap: 4 },
  feedbackTitle: { color: colors.foreground, fontSize: 18, fontWeight: '600' },
  iconTile: {
    alignItems: 'center',
    backgroundColor: 'rgba(222, 3, 77, 0.1)',
    borderRadius: radii['2xl'],
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
});
