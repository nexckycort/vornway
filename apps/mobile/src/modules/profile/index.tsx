import {
  AlertCircleIcon,
  AtSignIcon,
  BarChartIcon,
  BellIcon,
  BulbIcon,
  CameraIcon,
  LanguageCircleIcon,
  Logout01Icon,
  QrCodeIcon,
  ShieldIcon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { languages, type MessageKey, useI18n } from '@/lib/i18n';
import {
  disablePushNotifications,
  enablePushNotifications,
  getPushNotificationStatus,
  type PushNotificationStatus,
} from '@/lib/push-notifications';
import { colors } from '@/theme';
import { DeleteAccountCard } from './delete-account';
import { LanguageDialog } from './language-dialog';
import { ProfileActionRow } from './profile-action-row';
import { styles } from './profile.styles';
import { QrScanner } from './qr-scanner';
import { SessionsDialog } from './sessions-dialog';
import { UsernameDialog } from './username-dialog';

const notificationLabels: Record<PushNotificationStatus, MessageKey> = {
  enabled: 'profile.notificationsEnabled',
  unsupported: 'profile.notificationsUnsupported',
  blocked: 'profile.notificationsBlocked',
  'permission-required': 'profile.notificationsDisabled',
};

export default function ProfileScreen() {
  const { push, replace } = useRouter();
  const { t, locale } = useI18n();
  const { data: session } = authClient.useSession();
  const [usernameDialog, setUsernameDialog] = useState(false);
  const [sessionsDialog, setSessionsDialog] = useState(false);
  const [languageDialog, setLanguageDialog] = useState(false);
  const [notificationStatus, setNotificationStatus] =
    useState<PushNotificationStatus>('permission-required');
  const [isUpdatingNotifications, setIsUpdatingNotifications] = useState(false);
  const [imageOverride, setImageOverride] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const imageMutation = useMutation(api.users.image.mutationOptions());

  const user = (
    session as {
      user?: {
        name?: string | null;
        email?: string | null;
        image?: string | null;
        username?: string | null;
      };
    } | null
  )?.user;
  const userName = user?.name?.trim() || t('profile.defaultUser');
  const userEmail = user?.email?.trim() || t('profile.noEmail');
  const userImage = imageOverride || user?.image;
  const currentUsername = user?.username?.trim() || '';
  const currentSessionToken = (
    session as { session?: { token?: string | null } } | null
  )?.session?.token;
  const isStatsUser = userEmail.toLowerCase() === 'junior110120@gmail.com';

  useEffect(() => {
    let active = true;
    void getPushNotificationStatus()
      .then((status) => {
        if (active) setNotificationStatus(status);
      })
      .catch(() => {
        if (active) setNotificationStatus('permission-required');
      });

    return () => {
      active = false;
    };
  }, []);

  async function toggleNotifications() {
    setIsUpdatingNotifications(true);
    try {
      const status =
        notificationStatus === 'enabled'
          ? await disablePushNotifications()
          : await enablePushNotifications();
      setNotificationStatus(status);
      if (status === 'enabled') {
        Alert.alert(
          t('profile.notificationsOnTitle'),
          t('profile.notificationsOnCopy'),
        );
      } else if (status === 'blocked') {
        Alert.alert(
          t('profile.notificationsBlocked'),
          t('profile.notificationsBlockedCopy'),
        );
      }
    } catch {
      Alert.alert(t('profile.updateFailed'), t('profile.tryAgain'));
    } finally {
      setIsUpdatingNotifications(false);
    }
  }

  async function updatePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset?.base64) return;

    const dataUrl = `data:image/jpeg;base64,${asset.base64}`;
    const updated = await imageMutation
      .mutateAsync({ payload: { dataUrl } })
      .then(
        () => true,
        () => false,
      );

    if (!updated) {
      Alert.alert(t('profile.photoUpdateFailed'), t('profile.tryAgain'));
      return;
    }

    setImageOverride(dataUrl);
    await authClient.getSession();
  }

  async function logout() {
    setIsLoggingOut(true);
    await authClient.signOut();
    setIsLoggingOut(false);
    replace('/login');
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.pageTitle}>{t('profile.title')}</Text>

        <View style={styles.userCard}>
          <Pressable
            accessibilityLabel={t('profile.updatePhoto')}
            accessibilityRole="button"
            disabled={imageMutation.isPending}
            onPress={() => void updatePhoto()}
            style={styles.avatarButton}
          >
            {userImage ? (
              <Image source={{ uri: userImage }} style={styles.avatar} />
            ) : (
              <View style={styles.avatarFallback}>
                <HugeiconsIcon
                  icon={UserIcon}
                  size={24}
                  color={colors.primary}
                />
              </View>
            )}
            <View style={styles.cameraBadge}>
              <HugeiconsIcon
                icon={CameraIcon}
                size={14}
                color={colors.primaryForeground}
              />
            </View>
          </Pressable>
          <View style={styles.userCopy}>
            <Text style={styles.userName}>{userName}</Text>
            {currentUsername ? (
              <Text numberOfLines={1} style={styles.username}>
                @{currentUsername}
              </Text>
            ) : null}
            <Text numberOfLines={1} style={styles.email}>
              {userEmail}
            </Text>
          </View>
        </View>

        <View style={styles.list}>
          <ProfileActionRow
            icon={AtSignIcon}
            title={t('profile.username')}
            subtitle={
              currentUsername
                ? `@${currentUsername}`
                : t('profile.configureUsername')
            }
            trailing={t('profile.edit')}
            onPress={() => setUsernameDialog(true)}
          />
          <ProfileActionRow
            icon={BellIcon}
            title={t('profile.notifications')}
            subtitle={t(notificationLabels[notificationStatus])}
            trailing={
              isUpdatingNotifications
                ? '...'
                : notificationStatus === 'enabled'
                  ? t('common.disable')
                  : t('common.enable')
            }
            onPress={() => void toggleNotifications()}
          />
          <ProfileActionRow
            icon={LanguageCircleIcon}
            title={t('profile.language')}
            subtitle={languages[locale]}
            onPress={() => setLanguageDialog(true)}
          />
          <ProfileActionRow
            icon={ShieldIcon}
            title={t('profile.security')}
            subtitle={t('profile.securitySubtitle')}
            onPress={() => setSessionsDialog(true)}
          />
          <ProfileActionRow
            icon={AlertCircleIcon}
            title={t('profile.reportBug')}
            subtitle={t('profile.reportBugSubtitle')}
            onPress={() =>
              push({
                pathname: '/profile/feedback',
                params: { type: 'BUG' },
              } as never)
            }
          />
          <ProfileActionRow
            icon={BulbIcon}
            title={t('profile.requestFeature')}
            subtitle={t('profile.requestFeatureSubtitle')}
            onPress={() =>
              push({
                pathname: '/profile/feedback',
                params: { type: 'FEATURE_REQUEST' },
              } as never)
            }
          />
          {isStatsUser ? (
            <ProfileActionRow
              icon={BarChartIcon}
              title={t('profile.stats')}
              subtitle={t('profile.statsSubtitle')}
              trailing={t('profile.view')}
              onPress={() => push('/profile/stats' as never)}
            />
          ) : null}
          <ProfileActionRow
            icon={QrCodeIcon}
            title={t('profile.qrScanner')}
            subtitle={t('profile.qrScannerSubtitle')}
            onPress={() => setQrOpen(true)}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{t('profile.mainSession')}</Text>
          <Text style={styles.sectionCopy}>{t('profile.logoutCopy')}</Text>
          <Button
            disabled={isLoggingOut}
            onPress={() => void logout()}
            style={styles.logoutButton}
          >
            {isLoggingOut ? (
              <Spinner color={colors.primaryForeground} />
            ) : (
              <HugeiconsIcon
                icon={Logout01Icon}
                size={16}
                color={colors.primaryForeground}
              />
            )}
            <Text style={styles.logoutText}>
              {isLoggingOut ? t('profile.loggingOut') : t('profile.logout')}
            </Text>
          </Button>
        </View>

        <DeleteAccountCard />
      </ScrollView>

      <QrScanner
        open={qrOpen}
        onOpenChange={setQrOpen}
        onScanned={(code) => push(`/i/${code}` as never)}
      />
      <UsernameDialog
        key={String(usernameDialog)}
        open={usernameDialog}
        onOpenChange={setUsernameDialog}
        currentUsername={currentUsername}
      />
      <SessionsDialog
        open={sessionsDialog}
        onOpenChange={setSessionsDialog}
        currentSessionToken={currentSessionToken}
      />
      <LanguageDialog open={languageDialog} onOpenChange={setLanguageDialog} />
    </SafeAreaView>
  );
}
