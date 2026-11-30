import type { PropsWithChildren } from 'react';
import { DialogContent } from '@/components/ui/dialog';
import { dialogStyles } from './profile-dialog.styles';

export function ProfileDialogContent({ children }: PropsWithChildren) {
  return <DialogContent style={dialogStyles.content}>{children}</DialogContent>;
}
