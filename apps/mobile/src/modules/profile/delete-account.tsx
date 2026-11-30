import { Delete02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Alert, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { styles } from './profile.styles';

export function DeleteAccountCard() {
  const { replace } = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const { mutate, isPending } = useMutation({
    ...api.users.remove.mutationOptions(),
    onSuccess: async () => {
      // The server already dropped every session; this only clears the stored cookie.
      await authClient.signOut().catch(() => undefined);
      queryClient.clear();
      replace('/login');
    },
    onError: () =>
      Alert.alert(
        t('profile.deleteAccountFailed'),
        t('profile.deleteAccountFailedCopy'),
      ),
  });

  const confirmDeletion = () =>
    Alert.alert(
      t('profile.deleteAccountConfirmTitle'),
      t('profile.deleteAccountConfirmCopy'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('profile.deleteAccount'),
          style: 'destructive',
          onPress: () => mutate({}),
        },
      ],
    );

  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{t('profile.deleteAccountTitle')}</Text>
      <Text style={styles.sectionCopy}>{t('profile.deleteAccountCopy')}</Text>
      <Button
        disabled={isPending}
        onPress={confirmDeletion}
        variant="outline"
        style={styles.deleteAccountButton}
      >
        {isPending ? (
          <Spinner color={colors.destructive} />
        ) : (
          <>
            <HugeiconsIcon
              icon={Delete02Icon}
              size={16}
              color={colors.destructive}
            />
            <Text style={styles.deleteAccountText}>
              {t('profile.deleteAccount')}
            </Text>
          </>
        )}
      </Button>
    </View>
  );
}
