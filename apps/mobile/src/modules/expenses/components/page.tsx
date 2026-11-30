import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { colors, radii } from '@/theme';

export function PageScreen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      {children}
    </SafeAreaView>
  );
}

export function SubmitBar({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.submitBar, { paddingBottom: insets.bottom + 16 }]}>
      {children}
    </View>
  );
}

export function SubmitButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.submit,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={styles.submitText}>{label}</Text>
    </Pressable>
  );
}

export function Notice({
  tone,
  children,
}: {
  tone: 'error' | 'warning';
  children: ReactNode;
}) {
  return (
    <View style={[styles.notice, noticeStyles[tone]]}>
      <Text style={[styles.noticeText, noticeTextStyles[tone]]}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  submitBar: {
    backgroundColor: colors.card,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  submit: {
    alignItems: 'center',
    backgroundColor: '#F43F5E',
    borderRadius: radii.full,
    height: 56,
    justifyContent: 'center',
  },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '500',
  },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  notice: {
    borderRadius: radii['2xl'],
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  noticeText: { fontSize: 14, lineHeight: 20 },
});

const noticeStyles = StyleSheet.create({
  error: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  warning: { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' },
});

const noticeTextStyles = StyleSheet.create({
  error: { color: '#B91C1C' },
  warning: { color: '#B45309' },
});
