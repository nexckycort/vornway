import { CameraView, useCameraPermissions } from 'expo-camera';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ProfileDialogContent } from './profile-dialog';
import { dialogStyles } from './profile-dialog.styles';

function readInviteCode(value: string) {
  const trimmed = value.trim();
  const match = trimmed.match(/(?:join\.vornway\.com|\/i\/)(?:\/)?([^/?#]+)/i);
  return match?.[1] ?? trimmed;
}

export function QrScanner({
  open,
  onOpenChange,
  onScanned,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onScanned: (code: string) => void;
}) {
  const { t } = useI18n();
  const [permission, requestPermission] = useCameraPermissions();
  const [handled, setHandled] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setHandled(false);
        onOpenChange(next);
      }}
    >
      <ProfileDialogContent>
        <DialogHeader style={dialogStyles.header}>
          <DialogTitle style={dialogStyles.title}>
            {t('profile.qrDialog.title')}
          </DialogTitle>
          <DialogDescription style={dialogStyles.description}>
            {t('profile.qrDialog.description')}
          </DialogDescription>
        </DialogHeader>
        {!permission?.granted ? (
          <View style={styles.permission}>
            <Text style={styles.copy}>
              {t('profile.qrDialog.cameraPermission')}
            </Text>
            <Button onPress={() => void requestPermission()}>
              <Text style={dialogStyles.primaryText}>
                {t('profile.qrDialog.allowCamera')}
              </Text>
            </Button>
          </View>
        ) : (
          <View style={styles.cameraFrame}>
            <CameraView
              style={styles.camera}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={
                handled
                  ? undefined
                  : ({ data }) => {
                      setHandled(true);
                      const code = readInviteCode(data);
                      if (!code) {
                        Alert.alert(
                          t('profile.qrDialog.invalidQr'),
                          t('profile.tryAgain'),
                        );
                        setHandled(false);
                        return;
                      }
                      onOpenChange(false);
                      onScanned(code);
                    }
              }
            />
            <View style={styles.status}>
              <Text style={styles.statusTitle}>
                {t('profile.qrDialog.searching')}
              </Text>
              <Text style={styles.statusCopy}>
                {t('profile.qrDialog.readyCopy')}
              </Text>
            </View>
          </View>
        )}
        <Button variant="outline" onPress={() => onOpenChange(false)}>
          <Text style={dialogStyles.outlineText}>{t('common.close')}</Text>
        </Button>
      </ProfileDialogContent>
    </Dialog>
  );
}

const styles = StyleSheet.create({
  permission: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 12,
    padding: 16,
  },
  copy: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  cameraFrame: { gap: 12 },
  camera: {
    backgroundColor: colors.dark,
    borderRadius: 24,
    height: 280,
    overflow: 'hidden',
    width: '100%',
  },
  status: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  statusTitle: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  statusCopy: { color: colors.muted, fontSize: 12, lineHeight: 18 },
});
