import {
  ArrowLeftIcon,
  Delete02Icon,
  Edit03Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { ParticipantAvatar } from './participant-avatar';

const pageBackground = '#ECECEC';
const ink = '#202124';

export function ReceiptScreen({
  title,
  onBack,
  children,
}: PropsWithChildren<{ title: string; onBack: () => void }>) {
  const { t } = useI18n();
  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('groups.expense.backAria')}
          onPress={onBack}
          style={styles.back}
        >
          <HugeiconsIcon icon={ArrowLeftIcon} size={16} color={colors.text} />
        </Pressable>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <View style={styles.backSpacer} />
      </View>
      {children}
    </SafeAreaView>
  );
}

export function ReceiptHero({
  icon,
  iconBackground,
  description,
  amount,
  chip,
  date,
  payer,
}: {
  icon: ReactNode;
  iconBackground: string;
  description: string;
  amount: string;
  chip?: ReactNode;
  date: string;
  payer: string;
}) {
  return (
    <View style={styles.hero}>
      <View style={[styles.heroIcon, { backgroundColor: iconBackground }]}>
        {icon}
      </View>
      <Text numberOfLines={1} style={styles.description}>
        {description}
      </Text>
      <Text style={styles.amount}>{amount}</Text>
      {chip ? <View style={styles.chipRow}>{chip}</View> : null}
      <Text style={styles.meta}>
        {date}
        <Text style={styles.dot}> • </Text>
        <Text style={styles.metaStrong}>{payer}</Text>
      </Text>
    </View>
  );
}

export function ReceiptChip({
  label,
  color,
  background,
  leading,
}: {
  label: string;
  color: string;
  background: string;
  leading?: ReactNode;
}) {
  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      {leading}
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </View>
  );
}

export function ReceiptBody({ children }: PropsWithChildren) {
  return (
    <View style={styles.body}>
      <View style={[styles.notch, styles.notchLeft]} />
      <View style={[styles.notch, styles.notchRight]} />
      {children}
    </View>
  );
}

export function ReceiptSection({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

export function MemberLine({
  name,
  image,
  amount,
  detail,
  children,
}: PropsWithChildren<{
  name: string;
  image?: string | null;
  amount?: string;
  detail?: readonly string[];
}>) {
  return (
    <View>
      <View style={styles.memberRow}>
        <ParticipantAvatar name={name} image={image} />
        <View style={styles.memberCopy}>
          <Text numberOfLines={1} style={styles.memberName}>
            {name}
          </Text>
          {detail?.map((line) => (
            <Text key={line} style={styles.memberDetail}>
              {line}
            </Text>
          ))}
        </View>
        {amount ? <Text style={styles.memberAmount}>{amount}</Text> : null}
      </View>
      {children}
    </View>
  );
}

export function SoftPanel({ children }: PropsWithChildren) {
  return <View style={styles.panel}>{children}</View>;
}

export function DetailLine({
  label,
  value,
}: {
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <View>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

export function TotalLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.totalLine}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.totalValue}>{value}</Text>
    </View>
  );
}

export function ReceiptActions({
  onDelete,
  deleteLabel,
  onEdit,
  editLabel,
  primaryLabel,
  onPrimary,
  primaryDisabled,
}: {
  onDelete: () => void;
  deleteLabel: string;
  onEdit: () => void;
  editLabel: string;
  primaryLabel: string;
  onPrimary: () => void;
  primaryDisabled?: boolean;
}) {
  return (
    <View style={styles.actions}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={deleteLabel}
        onPress={onDelete}
        style={styles.iconAction}
      >
        <HugeiconsIcon icon={Delete02Icon} size={16} color={ink} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={editLabel}
        onPress={onEdit}
        style={styles.iconAction}
      >
        <HugeiconsIcon icon={Edit03Icon} size={16} color={ink} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        disabled={primaryDisabled}
        onPress={onPrimary}
        style={[styles.primary, primaryDisabled && styles.disabled]}
      >
        <Text style={styles.primaryText}>{primaryLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: pageBackground, flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  back: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radii.full,
    elevation: 1,
    height: 36,
    justifyContent: 'center',
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    width: 36,
  },
  backSpacer: { height: 36, width: 36 },
  title: {
    color: colors.foreground,
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  hero: {
    alignItems: 'center',
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  heroIcon: {
    alignItems: 'center',
    borderRadius: radii.full,
    height: 56,
    justifyContent: 'center',
    marginBottom: 12,
    width: 56,
  },
  description: { color: '#444444', fontSize: 16, fontWeight: '500' },
  amount: { color: ink, fontSize: 24, fontWeight: '600', marginTop: 4 },
  chipRow: { marginTop: 12 },
  chip: {
    alignItems: 'center',
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  chipText: { fontSize: 11, fontWeight: '600' },
  meta: { color: ink, fontSize: 12, marginTop: 12 },
  dot: { color: '#9CA3AF' },
  metaStrong: { color: ink, fontWeight: '600' },
  body: {
    borderColor: colors.border,
    borderStyle: 'dashed',
    borderTopWidth: 1,
    gap: 28,
    paddingBottom: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  notch: {
    backgroundColor: pageBackground,
    borderRadius: radii.full,
    height: 24,
    position: 'absolute',
    top: -12,
    width: 24,
  },
  notchLeft: { left: -12 },
  notchRight: { right: -12 },
  section: { gap: 16 },
  sectionTitle: { color: '#444444', fontSize: 12, fontWeight: '500' },
  memberRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  memberCopy: { flex: 1, minWidth: 0 },
  memberName: { color: ink, fontSize: 14, fontWeight: '500' },
  memberDetail: { color: colors.muted, fontSize: 12, lineHeight: 16 },
  memberAmount: { color: ink, fontSize: 14, fontWeight: '600' },
  panel: {
    backgroundColor: colors.background,
    borderRadius: radii['3xl'],
    gap: 16,
    padding: 16,
  },
  detailLabel: { color: colors.subtle, fontSize: 11, fontWeight: '500' },
  detailValue: { color: ink, fontSize: 14, fontWeight: '500', marginTop: 2 },
  totalLine: {
    alignItems: 'center',
    borderTopColor: '#E5E7EB',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
  },
  totalValue: { color: ink, fontSize: 14, fontWeight: '600' },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  iconAction: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: radii.full,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  primary: {
    alignItems: 'center',
    backgroundColor: '#080202',
    borderRadius: radii.full,
    flex: 1,
    height: 48,
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  disabled: { opacity: 0.5 },
});

export const receiptStyles = StyleSheet.create({
  scroll: { flexGrow: 1, paddingBottom: 32, paddingHorizontal: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    elevation: 3,
    overflow: 'hidden',
    shadowColor: colors.foreground,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.06,
    shadowRadius: 42,
  },
});
