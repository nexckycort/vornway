import type { ApiSuccess } from '@vornway/api-client';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { AvatarPicker } from '@/modules/expenses/components/avatar-picker';
import { ParticipantAvatar } from '@/modules/expenses/components/participant-avatar';
import {
  PillInput,
  SharedItemsCard,
  SplitAllRow,
  SplitAmount,
  SplitHeader,
  SplitMemberRow,
  SplitValueInput,
} from '@/modules/expenses/components/split-rows';
import { colors } from '@/theme';
import type { SharedExpenseItem, SplitMethod } from './expense-payload';

type Member = ApiSuccess<'groups', 'get'>['members'][number];
type Values = Record<string, string>;

const toNumber = (value: string | undefined) =>
  Number((value ?? '').replace(',', '.')) || 0;

export function ExpensePayersSection({
  members,
  paidByIds,
  onTogglePayer,
  payerValues,
  onPayerValueChange,
}: {
  members: readonly Member[];
  paidByIds: readonly string[];
  onTogglePayer: (memberId: string) => void;
  payerValues: Values;
  onPayerValueChange: (memberId: string, value: string) => void;
}) {
  const { t } = useI18n();
  const payers = members.filter((member) => paidByIds.includes(member.id));
  return (
    <View style={styles.section}>
      <AvatarPicker
        title={t('groups.expense.paidBy')}
        hint={
          paidByIds.length === 1
            ? t('groups.expense.payersSelectedOne')
            : t('groups.expense.payersSelectedMany', {
                count: paidByIds.length,
              })
        }
        people={members.map((member) => ({
          id: member.id,
          name: member.name,
          image: member.image,
          label: member.isCurrentUser ? t('groups.expense.you') : member.name,
        }))}
        selectedIds={paidByIds}
        onPress={onTogglePayer}
      />
      {payers.length > 1 ? (
        <View style={styles.payersCard}>
          {payers.map((payer) => (
            <View key={payer.id} style={styles.payerRow}>
              <ParticipantAvatar name={payer.name} image={payer.image} />
              <PillInput
                value={payerValues[payer.id] ?? ''}
                onChangeText={(value) => onPayerValueChange(payer.id, value)}
                keyboardType="decimal-pad"
                placeholder={t('groups.expense.totalPaidPlaceholder')}
                style={styles.payerInput}
              />
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function ExpenseSplitSection({
  members,
  currency,
  amount,
  selectedIds,
  onToggleParticipant,
  onToggleAll,
  splitMethod,
  onMethodPress,
  shareValues,
  onShareValueChange,
  sharedItems,
  onSharedItemsChange,
  lineItemDescriptions,
  onLineItemDescriptionChange,
}: {
  members: readonly Member[];
  currency: string;
  amount: string;
  selectedIds: readonly string[];
  onToggleParticipant: (memberId: string) => void;
  onToggleAll: () => void;
  splitMethod: SplitMethod;
  onMethodPress: () => void;
  shareValues: Values;
  onShareValueChange: (memberId: string, value: string) => void;
  sharedItems: SharedExpenseItem[];
  onSharedItemsChange: (
    update: (items: SharedExpenseItem[]) => SharedExpenseItem[],
  ) => void;
  lineItemDescriptions: Values;
  onLineItemDescriptionChange: (memberId: string, value: string) => void;
}) {
  const { t, locale } = useI18n();
  const money = (value: number) => formatCurrency(currency, value, locale);
  const total = toNumber(amount);
  const count = selectedIds.length;
  const sharedAmount = sharedItems.reduce(
    (sum, item) => sum + toNumber(item.amount),
    0,
  );
  const sharedShare = count > 0 ? sharedAmount / count : 0;
  const baseAmount = Math.max(total - sharedAmount, 0);
  const equalShare = count > 0 ? total / count : 0;
  const splitSum = selectedIds.reduce(
    (sum, memberId) => sum + toNumber(shareValues[memberId]),
    0,
  );
  const computed = (memberId: string) =>
    splitMethod === 'percentage'
      ? baseAmount * (toNumber(shareValues[memberId]) / 100) + sharedShare
      : toNumber(shareValues[memberId]) + sharedShare;
  const allSelected = members.length > 0 && count === members.length;
  return (
    <View style={styles.section}>
      <SplitHeader
        title={t('groups.expense.splitWith')}
        method={splitMethod}
        onMethodPress={onMethodPress}
      />
      <SplitAllRow
        label={t('groups.expense.all')}
        allSelected={allSelected}
        onPress={onToggleAll}
        total={
          splitMethod === 'equal'
            ? money(equalShare)
            : splitMethod === 'percentage'
              ? `${splitSum.toFixed(2)}% · +${money(sharedAmount)}`
              : money(splitSum + sharedAmount)
        }
      />
      {splitMethod !== 'equal' ? (
        <SharedItemsCard
          items={sharedItems.map((item) => ({ ...item, key: item.id }))}
          onAdd={() =>
            onSharedItemsChange((current) => [
              ...current,
              { id: `${Date.now()}-${current.length}`, name: '', amount: '' },
            ])
          }
          onChange={(index, patch) =>
            onSharedItemsChange((current) =>
              current.map((entry, itemIndex) =>
                itemIndex === index ? { ...entry, ...patch } : entry,
              ),
            )
          }
          onRemove={(index) =>
            onSharedItemsChange((current) =>
              current.filter((_, itemIndex) => itemIndex !== index),
            )
          }
          footer={
            sharedAmount > 0 && count > 0 ? (
              <Text style={styles.hint}>
                {t('groups.expense.sharedAmountPerPerson', {
                  amount: money(sharedShare),
                })}
              </Text>
            ) : null
          }
        />
      ) : null}
      <View style={styles.members}>
        {members.map((member) => {
          const selected = selectedIds.includes(member.id);
          return (
            <SplitMemberRow
              key={member.id}
              name={member.name}
              image={member.image}
              suffix={
                member.isCurrentUser ? t('groups.expense.you') : undefined
              }
              detail={
                splitMethod !== 'equal' && selected
                  ? money(computed(member.id))
                  : undefined
              }
              selected={selected}
              onToggle={() => onToggleParticipant(member.id)}
              trailing={
                !selected ? (
                  <SplitAmount value="0" muted />
                ) : splitMethod === 'equal' ? (
                  <SplitAmount value={money(equalShare)} />
                ) : (
                  <SplitValueInput
                    value={shareValues[member.id] ?? ''}
                    onChangeText={(value) =>
                      onShareValueChange(member.id, value)
                    }
                    unit={splitMethod === 'percentage' ? '%' : currency}
                    placeholder={splitMethod === 'percentage' ? '0' : '0.00'}
                  />
                )
              }
            >
              {splitMethod === 'exact' && selected ? (
                <PillInput
                  value={lineItemDescriptions[member.id] ?? ''}
                  onChangeText={(value) =>
                    onLineItemDescriptionChange(member.id, value)
                  }
                  placeholder={t('groups.expense.lineItemDetailPlaceholder', {
                    name: member.name,
                  })}
                  style={styles.lineItem}
                />
              ) : null}
            </SplitMemberRow>
          );
        })}
      </View>
      <Text style={styles.hint}>
        {count === 0
          ? t('groups.expense.selectParticipantToSplit')
          : splitMethod === 'percentage'
            ? t('groups.expense.splitSummaryPercentage', {
                count,
                percent: splitSum.toFixed(2),
                baseAmount: money(baseAmount),
                totalAmount: money(total),
              })
            : t('groups.expense.splitSummaryAmount', {
                count,
                amount: money(
                  splitMethod === 'equal' ? total : splitSum + sharedAmount,
                ),
                totalAmount: money(total),
              })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 16 },
  payersCard: {
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  payerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  payerInput: { flex: 1 },
  members: { gap: 12 },
  lineItem: { height: 40, marginLeft: 36 },
  hint: { color: '#6B7280', fontSize: 12 },
});
