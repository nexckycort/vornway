import { Share02Icon, UserAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { PageHeader } from '@/modules/groups/[id]/reports/components/page-header';
import { colors } from '@/theme';

export function GroupCreated({
  name,
  inviteLink,
  imageDataUrl,
  queued,
  onBack,
  onOpen,
}: {
  name: string;
  inviteLink: string;
  imageDataUrl: string | null;
  queued: boolean;
  onBack: () => void;
  onOpen: () => void;
}) {
  const { t } = useI18n();
  return (
    <SafeAreaView style={styles.screen}>
      <PageHeader
        title={t('groups.participants.createdGroupAlt')}
        backLabel={t('common.back')}
        onBack={onBack}
      />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>
          {t('groups.participants.createdTitle', { name })}
        </Text>
        <Text style={styles.copy}>
          {queued
            ? t('groups.pendingCopy')
            : t('groups.participants.createdCopy')}
        </Text>
        <View style={styles.badgeWrap}>
          <View style={styles.badgeBack} />
          <View style={styles.badgeFront}>
            {imageDataUrl ? (
              <Image
                source={{ uri: imageDataUrl }}
                accessibilityLabel={name}
                contentFit="cover"
                style={styles.badgeImage}
              />
            ) : (
              <HugeiconsIcon
                icon={UserAdd01Icon}
                size={24}
                color={colors.primary}
              />
            )}
          </View>
        </View>
        {inviteLink ? (
          <View>
            <Text style={styles.sectionTitle}>
              {t('groups.participants.shareCreatedTitle')}
            </Text>
            <View style={styles.link}>
              <Text selectable numberOfLines={1} style={styles.linkText}>
                {inviteLink}
              </Text>
            </View>
            <Button
              variant="outline"
              style={styles.share}
              onPress={() =>
                void Share.share({
                  title: name,
                  message: `${t('groups.participants.shareCreatedText', { name })}: ${inviteLink}`,
                  url: inviteLink,
                })
              }
            >
              <HugeiconsIcon icon={Share02Icon} size={16} color={colors.text} />
              <Text style={styles.shareText}>
                {t('groups.participants.shareLink')}
              </Text>
            </Button>
          </View>
        ) : null}
        <View style={styles.steps}>
          <Text style={styles.sectionTitle}>
            {t('groups.participants.nextStepsTitle')}
          </Text>
          <Text style={styles.step}>
            {'• '}
            <Text style={styles.strong}>
              {t('groups.participants.inviteStrong')}
            </Text>{' '}
            {t('groups.participants.inviteMore')}
          </Text>
          <Text style={styles.step}>
            {'• '}
            {t('groups.participants.startRegister')}{' '}
            <Text style={styles.strong}>
              {t('groups.participants.registerExpensesStrong')}
            </Text>{' '}
            {t('groups.participants.sharedExpensesSuffix')}
          </Text>
          <Text style={styles.step}>
            {'• '}
            <Text style={styles.strong}>
              {t('groups.participants.reviewBalancesStrong')}
            </Text>{' '}
            {t('groups.participants.realTimeSuffix')}
          </Text>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button size="lg" onPress={onOpen}>
          <Text style={styles.openText}>
            {queued
              ? t('groups.form.backToSpaces')
              : t('groups.participants.goToGroup')}
          </Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  content: { gap: 16, padding: 16, paddingTop: 8 },
  title: {
    color: colors.foreground,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 24 },
  badgeWrap: { alignSelf: 'center', height: 80, width: 112 },
  badgeBack: {
    backgroundColor: colors.primary,
    borderRadius: 24,
    height: 60,
    position: 'absolute',
    right: 4,
    top: 4,
    width: 60,
  },
  badgeFront: {
    alignItems: 'center',
    backgroundColor: '#FFF4F7',
    borderColor: colors.card,
    borderRadius: 22,
    borderWidth: 3,
    boxShadow: '0 14px 28px rgba(15, 23, 42, 0.14)',
    height: 64,
    justifyContent: 'center',
    left: 8,
    overflow: 'hidden',
    position: 'absolute',

    top: 8,
    width: 64,
  },
  badgeImage: { height: '100%', width: '100%' },
  sectionTitle: { color: colors.foreground, fontSize: 16, fontWeight: '600' },
  link: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    marginTop: 8,
    paddingHorizontal: 16,
  },
  linkText: { color: colors.text, fontSize: 14 },
  share: { borderColor: colors.border, marginTop: 8 },
  shareText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  steps: { gap: 6 },
  step: { color: colors.text, fontSize: 14, lineHeight: 24 },
  strong: { color: colors.foreground, fontWeight: '600' },
  footer: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  openText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
});
