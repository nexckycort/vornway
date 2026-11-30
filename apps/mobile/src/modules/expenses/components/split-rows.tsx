import {
  Add01Icon,
  CheckIcon,
  ChevronDownIcon,
  Delete02Icon,
  MinusSignIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import { ParticipantAvatar } from './participant-avatar';
import type { SplitMethod } from './split-method';

const accent = '#F43F5E';

export function SplitHeader({
  title,
  method,
  onMethodPress,
}: {
  title: string;
  method: SplitMethod;
  onMethodPress: () => void;
}) {
  const { t } = useI18n();
  const label =
    method === 'equal'
      ? t('groups.expense.splitEqual')
      : method === 'percentage'
        ? t('groups.expense.splitPercentage')
        : t('groups.expense.splitExact');
  return (
    <View style={styles.header}>
      <Text style={styles.headerTitle}>{title}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onMethodPress}
        style={styles.methodButton}
      >
        <Text style={styles.methodText}>{label}</Text>
        <HugeiconsIcon icon={ChevronDownIcon} size={16} color={accent} />
      </Pressable>
    </View>
  );
}

export function SplitAllRow({
  label,
  allSelected,
  total,
  onPress,
}: {
  label: string;
  allSelected: boolean;
  total: string;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={!onPress}
      onPress={onPress}
      style={styles.allRow}
    >
      <View style={styles.squareCheck}>
        <HugeiconsIcon
          icon={allSelected ? MinusSignIcon : Add01Icon}
          size={16}
          color="#FFFFFF"
        />
      </View>
      <Text style={styles.allLabel}>{label}</Text>
      <Text style={styles.allTotal}>{total}</Text>
    </Pressable>
  );
}

export function SplitMemberRow({
  name,
  image,
  suffix,
  detail,
  selected,
  onToggle,
  trailing,
  children,
}: {
  name: string;
  image?: string | null;
  suffix?: string;
  detail?: string;
  selected: boolean;
  onToggle?: () => void;
  trailing: ReactNode;
  children?: ReactNode;
}) {
  return (
    <View style={styles.memberBlock}>
      <View style={styles.memberRow}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: selected }}
          disabled={!onToggle}
          onPress={onToggle}
          style={styles.memberMain}
        >
          <View style={[styles.circleCheck, !selected && styles.unchecked]}>
            <HugeiconsIcon
              icon={selected ? CheckIcon : Add01Icon}
              size={16}
              color="#FFFFFF"
            />
          </View>
          <ParticipantAvatar name={name} image={image} />
          <View style={styles.memberCopy}>
            <Text numberOfLines={1} style={styles.memberName}>
              {name}
              {suffix ? <Text style={styles.suffix}> {suffix}</Text> : null}
            </Text>
            {detail ? <Text style={styles.detail}>{detail}</Text> : null}
          </View>
        </Pressable>
        {trailing}
      </View>
      {children}
    </View>
  );
}

export function SplitAmount({
  value,
  muted,
}: {
  value: string;
  muted?: boolean;
}) {
  return (
    <Text style={muted ? styles.amountMuted : styles.amount}>{value}</Text>
  );
}

export function SplitValueInput({
  value,
  onChangeText,
  unit,
  placeholder,
}: {
  value: string;
  onChangeText: (value: string) => void;
  unit: string;
  placeholder: string;
}) {
  return (
    <View style={styles.valueRow}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType="decimal-pad"
        placeholder={placeholder}
        placeholderTextColor={colors.subtle}
        style={styles.valueInput}
      />
      <Text style={styles.unit}>{unit}</Text>
    </View>
  );
}

export function PillInput({
  style,
  ...props
}: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor={colors.subtle}
      style={[styles.pill, style]}
      {...props}
    />
  );
}

export function SharedItemsCard({
  items,
  onAdd,
  onChange,
  onRemove,
  footer,
}: {
  items: readonly { key: string; name: string; amount: string }[];
  onAdd: () => void;
  onChange: (index: number, patch: { name?: string; amount?: string }) => void;
  onRemove: (index: number) => void;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.sharedCard}>
      <View style={styles.sharedHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('groups.expense.addSharedExpenseAria')}
          onPress={onAdd}
          style={styles.squareCheck}
        >
          <HugeiconsIcon icon={Add01Icon} size={16} color="#FFFFFF" />
        </Pressable>
        <View style={styles.memberCopy}>
          <Text style={styles.sharedTitle}>
            {t('groups.expense.sharedExpenseTitle')}
          </Text>
          <Text style={styles.detail}>
            {t('groups.expense.sharedExpenseDescription')}
          </Text>
        </View>
      </View>
      {items.map((item, index) => (
        <View key={item.key} style={styles.sharedItem}>
          <PillInput
            value={item.name}
            onChangeText={(name) => onChange(index, { name })}
            placeholder={t('groups.expense.sharedExpenseNamePlaceholder')}
            style={styles.sharedName}
          />
          <PillInput
            value={item.amount}
            onChangeText={(amount) => onChange(index, { amount })}
            keyboardType="decimal-pad"
            placeholder="0"
            style={styles.sharedAmount}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('groups.expense.removeSharedExpenseAria')}
            onPress={() => onRemove(index)}
            style={styles.removeButton}
          >
            <HugeiconsIcon icon={Delete02Icon} size={16} color="#6B7280" />
          </Pressable>
        </View>
      ))}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  headerTitle: { color: '#4B5563', fontSize: 14 },
  methodButton: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  methodText: { color: accent, fontSize: 14, fontWeight: '500' },
  allRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  squareCheck: {
    alignItems: 'center',
    backgroundColor: accent,
    borderRadius: 4,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  allLabel: { color: '#111827', fontSize: 14, fontWeight: '500' },
  allTotal: { color: '#6B7280', fontSize: 14, marginLeft: 'auto' },
  memberBlock: { gap: 8 },
  memberRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'space-between',
  },
  memberMain: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    minWidth: 0,
  },
  circleCheck: {
    alignItems: 'center',
    backgroundColor: accent,
    borderRadius: radii.full,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  unchecked: { backgroundColor: '#D1D5DB' },
  memberCopy: { flex: 1, minWidth: 0 },
  memberName: { color: '#111827', fontSize: 14 },
  suffix: { color: '#6B7280' },
  detail: { color: '#6B7280', fontSize: 12 },
  amount: { color: '#111827', fontSize: 14, fontWeight: '500' },
  amountMuted: { color: colors.subtle, fontSize: 14 },
  valueRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  valueInput: {
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    color: '#111827',
    fontFamily: fonts.regular,
    fontSize: 14,
    height: 40,
    paddingHorizontal: 12,
    paddingVertical: 0,
    textAlign: 'right',
    width: 80,
  },
  unit: { color: colors.subtle, fontSize: 12 },
  pill: {
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    color: '#111827',
    fontFamily: fonts.regular,
    fontSize: 14,
    height: 44,
    paddingHorizontal: 16,
    paddingVertical: 0,
  },
  sharedCard: {
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sharedHeader: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  sharedTitle: { color: '#111827', fontSize: 14, fontWeight: '500' },
  sharedItem: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  sharedName: { flex: 1, minWidth: 0 },
  sharedAmount: { textAlign: 'right', width: 112 },
  removeButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
});
