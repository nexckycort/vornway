import { useMutation } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { Alert, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { ProfileDialogContent } from '../profile/profile-dialog';
import { dialogStyles } from '../profile/profile-dialog.styles';
import { isValidUsername } from './username';
import { UsernameField } from './username-field';

export function useUsernameRequirement() {
  const { t } = useI18n();
  const { data: session } = authClient.useSession();
  const currentUsername = (
    session as { user?: { username?: string | null } } | null
  )?.user?.username?.trim();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState('');
  const usernameMutation = useMutation(api.users.username.mutationOptions());
  const isSaving = usernameMutation.isPending;
  const resolution = useRef<((allowed: boolean) => void) | null>(null);

  const ensureUsername = useCallback(() => {
    if (currentUsername) return Promise.resolve(true);

    setUsername('');
    setOpen(true);
    resolution.current?.(false);

    return new Promise<boolean>((resolve) => {
      resolution.current = resolve;
    });
  }, [currentUsername]);

  const cancel = useCallback(() => {
    setOpen(false);
    resolution.current?.(false);
    resolution.current = null;
  }, []);

  const save = useCallback(async () => {
    const normalized = username.trim().toLowerCase();
    if (!isValidUsername(normalized)) {
      Alert.alert(t('profile.usernameInvalid'), t('profile.usernameRules'));
      return;
    }

    try {
      await usernameMutation.mutateAsync({ payload: { username: normalized } });

      await authClient.getSession();
      const resolve = resolution.current;
      resolution.current = null;
      setOpen(false);
      resolve?.(true);
    } catch {
      Alert.alert(t('profile.usernameSaveFailed'), t('profile.tryAgain'));
    }
  }, [t, username, usernameMutation]);

  const dialog = (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) cancel();
      }}
    >
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.chooseUsernameTitle')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.chooseUsernameCopy')}
          </DialogDescription>
        </DialogHeader>
        <UsernameField value={username} onChangeText={setUsername} />
        <View style={dialogStyles.stack}>
          <Button
            disabled={isSaving || !isValidUsername(username.trim())}
            onPress={() => void save()}
            size="lg"
          >
            {isSaving ? (
              <Spinner color={colors.primaryForeground} />
            ) : (
              <Text style={dialogStyles.primaryText}>
                {t('profile.saveUsername')}
              </Text>
            )}
          </Button>
          <Button variant="ghost" disabled={isSaving} onPress={cancel}>
            <Text style={dialogStyles.outlineText}>{t('common.cancel')}</Text>
          </Button>
        </View>
      </ProfileDialogContent>
    </Dialog>
  );

  return { ensureUsername, usernameDialog: dialog };
}
