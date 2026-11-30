import { CheckIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import type { SplitMethod } from './split-method';

export function OptionsDrawer({
  open,
  onOpenChange,
  title,
  description,
  action,
  children,
}: PropsWithChildren<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  action?: ReactNode;
}>) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
          {description ? (
            <DrawerDescription>{description}</DrawerDescription>
          ) : null}
          {action}
        </DrawerHeader>
        <ScrollView contentContainerStyle={styles.list}>{children}</ScrollView>
      </DrawerContent>
    </Drawer>
  );
}

export function RadioRow({
  label,
  leading,
  selected,
  onPress,
}: {
  label: string;
  leading?: ReactNode;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={styles.radioRow}
    >
      <View style={styles.radioLead}>
        {leading}
        <Text numberOfLines={1} style={styles.radioLabel}>
          {label}
        </Text>
      </View>
      <View style={[styles.radio, selected && styles.radioSelected]}>
        {selected ? (
          <HugeiconsIcon icon={CheckIcon} size={16} color="#FFFFFF" />
        ) : null}
      </View>
    </Pressable>
  );
}

export function SplitMethodDrawer({
  open,
  onOpenChange,
  value,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: SplitMethod;
  onChange: (method: SplitMethod) => void;
}) {
  const { t } = useI18n();
  const methods = [
    {
      value: 'equal',
      label: t('groups.expense.splitEqual'),
      description: t('groups.expense.splitEqualDescription'),
    },
    {
      value: 'percentage',
      label: t('groups.expense.splitPercentage'),
      description: t('groups.expense.splitPercentageDescription'),
    },
    {
      value: 'exact',
      label: t('groups.expense.splitExact'),
      description: t('groups.expense.splitExactDescription'),
    },
  ] as const;
  return (
    <OptionsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.expense.splitMethodTitle')}
      description={t('groups.expense.splitMethodDescription')}
    >
      {methods.map((method) => {
        const active = method.value === value;
        return (
          <Pressable
            key={method.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => {
              onChange(method.value);
              onOpenChange(false);
            }}
            style={[styles.methodRow, active && styles.methodRowActive]}
          >
            <View style={styles.methodCopy}>
              <Text style={styles.methodLabel}>{method.label}</Text>
              <Text style={styles.methodDescription}>{method.description}</Text>
            </View>
            {active ? (
              <HugeiconsIcon icon={CheckIcon} size={20} color="#F43F5E" />
            ) : null}
          </Pressable>
        );
      })}
    </OptionsDrawer>
  );
}

const styles = StyleSheet.create({
  list: { gap: 4, paddingBottom: 12 },
  radioRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  radioLead: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  radioLabel: {
    color: '#111827',
    flexShrink: 1,
    fontSize: 16,
    fontWeight: '500',
  },
  radio: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D1D5DB',
    borderRadius: radii.full,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  radioSelected: { backgroundColor: '#F43F5E', borderColor: '#F43F5E' },
  methodRow: {
    alignItems: 'center',
    borderRadius: radii['2xl'],
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    padding: 16,
  },
  methodRowActive: { backgroundColor: '#FFF1F2' },
  methodCopy: { flex: 1, gap: 2 },
  methodLabel: { color: colors.heading, fontSize: 16, fontWeight: '600' },
  methodDescription: { color: colors.muted, fontSize: 14 },
});
