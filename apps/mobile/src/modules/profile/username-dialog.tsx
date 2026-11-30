import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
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
import { isValidUsername } from '../username/username';
import { UsernameField } from '../username/username-field';
import { ProfileDialogContent } from './profile-dialog';
import { dialogStyles } from './profile-dialog.styles';

export function UsernameDialog({
  open,
  onOpenChange,
  currentUsername,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUsername: string;
}) {
  const { t } = useI18n();
  const [username, setUsername] = useState(currentUsername);
  const usernameMutation = useMutation(api.users.username.mutationOptions());
  const normalized = username.trim().toLowerCase();

  async function saveUsername() {
    if (!isValidUsername(normalized)) {
      Alert.alert(t('profile.usernameInvalid'), t('profile.usernameRules'));
      return;
    }

    const updated = await usernameMutation
      .mutateAsync({ payload: { username: normalized } })
      .then(
        () => true,
        () => false,
      );

    if (!updated) {
      Alert.alert(t('profile.usernameUpdateFailed'), t('profile.tryAgain'));
      return;
    }

    onOpenChange(false);
    await authClient.getSession();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.editUsernameTitle')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.editUsernameCopy')}
          </DialogDescription>
        </DialogHeader>
        <UsernameField value={username} onChangeText={setUsername} />
        <View style={dialogStyles.actions}>
          <Button
            variant="outline"
            onPress={() => onOpenChange(false)}
            style={dialogStyles.action}
          >
            <Text style={dialogStyles.outlineText}>{t('common.cancel')}</Text>
          </Button>
          <Button
            disabled={
              usernameMutation.isPending ||
              !isValidUsername(normalized) ||
              normalized === currentUsername
            }
            onPress={() => void saveUsername()}
            style={dialogStyles.action}
          >
            {usernameMutation.isPending ? (
              <Spinner color={colors.primaryForeground} />
            ) : (
              <Text style={dialogStyles.primaryText}>
                {t('common.saveChanges')}
              </Text>
            )}
          </Button>
        </View>
      </ProfileDialogContent>
    </Dialog>
  );
}
