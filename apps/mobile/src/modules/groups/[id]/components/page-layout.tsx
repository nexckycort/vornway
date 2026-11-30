import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '@/components/ui/page-header';
import { colors } from '@/theme';

export function PageLayout({
  title,
  onBack,
  children,
}: PropsWithChildren<{ title: string; onBack: () => void }>) {
  return (
    <SafeAreaView style={styles.screen}>
      <PageHeader title={title} onBack={onBack} />
      {children}
    </SafeAreaView>
  );
}

export const pageStyles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 24, paddingHorizontal: 16 },
  centered: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 16,
  },
  muted: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14, lineHeight: 20 },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '500' },
});

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
});
