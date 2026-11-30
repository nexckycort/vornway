import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { DialogContent } from '@/components/ui/dialog';
import { dialogStyles } from './profile-dialog.styles';

export function ProfileDialogContent({ children }: PropsWithChildren) {
  return (
    <DialogContent style={dialogStyles.content}>
      <View style={dialogStyles.body}>{children}</View>
    </DialogContent>
  );
}
