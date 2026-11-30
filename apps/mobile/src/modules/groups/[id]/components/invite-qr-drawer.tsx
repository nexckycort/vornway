import { Image } from 'expo-image';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { colors } from '@/theme';

export const inviteLink = (inviteCode: string) =>
  `https://join.vornway.com/${inviteCode}`;

export function InviteQrDrawer({
  open,
  onOpenChange,
  title,
  description,
  inviteCode,
  qrLabel,
  children,
}: PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  inviteCode: string | null | undefined;
  qrLabel: string;
}>) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <View style={styles.body}>
          {inviteCode ? (
            <View style={styles.qrCard}>
              <Image
                style={styles.qr}
                accessibilityLabel={qrLabel}
                source={{
                  uri: `https://quickchart.io/qr?size=420&text=${encodeURIComponent(
                    inviteLink(inviteCode),
                  )}`,
                }}
                contentFit="contain"
              />
            </View>
          ) : null}
          {children}
        </View>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12, paddingBottom: 20 },
  qrCard: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    padding: 16,
  },
  qr: { borderRadius: 24, height: 256, width: 256 },
});
