import { Delete02Icon, PencilIcon, PinIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { Drawer, DrawerContent } from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { CategoryIcon } from './category-icon';
import type { TimelineExpense } from './expense-row';

export function ExpenseOptionsDrawer({
  expense,
  isPinned,
  isDeleting,
  onClose,
  onEdit,
  onTogglePin,
  onDelete,
}: {
  expense: TimelineExpense | null;
  isPinned: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onEdit: (expense: TimelineExpense) => void;
  onTogglePin: (expense: TimelineExpense) => void;
  onDelete: (expense: TimelineExpense) => void;
}) {
  const { locale, t } = useI18n();
  const balance = expense?.currentUserBalance;
  const canEdit = expense ? !expense.isSettlement && !expense.isDeleted : false;

  return (
    <Drawer
      open={expense !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent>
        {expense ? (
          <View style={styles.content}>
            <View style={styles.summary}>
              <View style={styles.icon}>
                <CategoryIcon
                  icon={expense.category?.icon}
                  color="#202124"
                  fallback={<Text style={styles.emoji}>💸</Text>}
                />
              </View>
              <View style={styles.summaryCopy}>
                <Text numberOfLines={1} style={styles.description}>
                  {expense.description}
                </Text>
                {expense.paidBy ? (
                  <Text numberOfLines={1} style={styles.meta}>
                    {t('groups.detail.paidBy', { names: expense.paidBy.name })}
                  </Text>
                ) : null}
              </View>
              <View style={styles.amounts}>
                <Text style={styles.amount}>
                  {formatCurrency(expense.currency, expense.amount, locale)}
                </Text>
                {typeof balance === 'number' ? (
                  <Text
                    style={[
                      styles.balance,
                      balance > 0
                        ? styles.owed
                        : balance < 0
                          ? styles.owing
                          : null,
                    ]}
                  >
                    {balance === 0
                      ? t('groups.detail.noBalance')
                      : t(
                          balance > 0
                            ? 'groups.detail.theyOwe'
                            : 'groups.detail.youOwe',
                          {
                            amount: formatCurrency(
                              expense.currency,
                              Math.abs(balance),
                              locale,
                            ),
                          },
                        )}
                  </Text>
                ) : null}
              </View>
            </View>
            {canEdit ? (
              <OptionRow
                icon={PencilIcon}
                label={t('groups.actions.editExpense')}
                onPress={() => onEdit(expense)}
              />
            ) : null}
            {canEdit ? (
              <OptionRow
                icon={PinIcon}
                label={t(
                  isPinned ? 'groups.actions.unpin' : 'groups.actions.pin',
                )}
                onPress={() => onTogglePin(expense)}
              />
            ) : null}
            {expense.isDeleted ? null : (
              <OptionRow
                icon={Delete02Icon}
                label={t('groups.detail.delete')}
                onPress={() => onDelete(expense)}
                disabled={isDeleting}
                tone="danger"
              />
            )}
          </View>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}

function OptionRow({
  icon,
  label,
  onPress,
  disabled,
  tone = 'default',
}: {
  icon: IconSvgElement;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}) {
  const color = tone === 'danger' ? '#EF4444' : '#202124';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.option, disabled ? styles.disabled : null]}
    >
      <HugeiconsIcon icon={icon} size={20} color={color} />
      <Text
        style={[styles.optionLabel, tone === 'danger' ? styles.danger : null]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { gap: 12, paddingBottom: 20, paddingTop: 4 },
  summary: {
    alignItems: 'flex-start',
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  icon: {
    alignItems: 'center',
    backgroundColor: '#EEEEEE',
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  emoji: { fontSize: 18 },
  summaryCopy: { flex: 1, minWidth: 0 },
  description: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  meta: { color: colors.muted, fontSize: 12 },
  amounts: { alignItems: 'flex-end' },
  amount: { color: '#202124', fontSize: 14, fontWeight: '600' },
  balance: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  owed: { color: '#10B981' },
  owing: { color: '#EF4444' },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    padding: 4,
  },
  optionLabel: { color: colors.heading, fontSize: 16, fontWeight: '500' },
  danger: { color: '#EF4444' },
  disabled: { opacity: 0.6 },
});
