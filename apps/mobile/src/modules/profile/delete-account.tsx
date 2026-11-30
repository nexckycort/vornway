import { Ionicons } from '@react-native-vector-icons/ionicons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Alert } from 'react-native';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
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
    <Card style={styles.card}>
      <Text style={styles.sessionLabel}>{t('profile.deleteAccountTitle')}</Text>
      <Text style={styles.sessionCopy}>{t('profile.deleteAccountCopy')}</Text>
      <Button
        disabled={isPending}
        onPress={confirmDeletion}
        variant="outline"
        style={styles.deleteAccountButton}
      >
        {isPending ? (
          <Spinner color="#EF4444" />
        ) : (
          <>
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
            <Text style={styles.deleteAccountText}>
              {t('profile.deleteAccount')}
            </Text>
          </>
        )}
      </Button>
    </Card>
  );
}
