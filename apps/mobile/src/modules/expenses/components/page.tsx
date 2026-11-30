import { ChevronLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export function PageScreen({ children }: PropsWithChildren) {
  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      {children}
    </SafeAreaView>
  );
}

export function PageHeader({
  title,
  eyebrow,
  onBack,
}: {
  title: string;
  eyebrow?: string;
  onBack: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('groups.expense.backAria')}
        onPress={onBack}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <HugeiconsIcon icon={ChevronLeftIcon} size={24} color="#1F2937" />
      </Pressable>
      <View style={styles.titleBlock}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
      </View>
      <View style={styles.spacer} />
    </View>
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  back: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.input,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  titleBlock: { alignItems: 'center', flex: 1, minWidth: 0 },
  eyebrow: { color: '#4C4C4C', fontSize: 12, lineHeight: 16 },
  title: { color: colors.foreground, fontSize: 16, fontWeight: '500' },
  spacer: { height: 44, width: 44 },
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
