import { UserGroupIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api, withErrorMessage } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import {
  DetailLine,
  MemberLine,
  ReceiptActions,
  ReceiptBody,
  ReceiptChip,
  ReceiptHero,
  ReceiptScreen,
  ReceiptSection,
  receiptStyles,
  SoftPanel,
} from '../../../components/receipt';
import { EditDrawer } from './edit-drawer';
import { SettleDrawer } from './settle-drawer';

export default function QuickSplitExpenseDetailScreen() {
  const { quickSplitId, expenseId, from } = useLocalSearchParams<{
    quickSplitId: string;
    expenseId: string;
    from?: 'home' | 'friends';
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, locale } = useI18n();
  const { data: session } = authClient.useSession();
  const currentUserId = (session as { user?: { id?: string | null } } | null)
    ?.user?.id;
  const dateLocale = locale === 'en' ? 'en-US' : 'es-CO';
  const [settleOpen, setSettleOpen] = useState(false);
  const [settlement, setSettlement] = useState('');
  const [selectedFromId, setFromParticipantId] = useState('');
  const [selectedToId, setToParticipantId] = useState('');
  const [expandedSettlementParticipants, setExpandedSettlementParticipants] =
    useState<Record<string, boolean>>({});
  const [editOpen, setEditOpen] = useState(false);
  const [editDescription, setEditDescription] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editMethod, setEditMethod] = useState<
    'equal' | 'percentage' | 'exact'
  >('equal');
  const [editShares, setEditShares] = useState<Record<string, string>>({});
  const [editCategory, setEditCategory] = useState('');
  const [editItems, setEditItems] = useState<
    { name: string; amount: string }[]
  >([]);
  const expenseQuery = useQuery({
    ...api.quickSplits.expenseDetail.queryOptions({
      params: { id: quickSplitId ?? '', expenseId: expenseId ?? '' },
    }),
    enabled: Boolean(quickSplitId && expenseId),
  });
  const invalidateExpenses = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      queryClient.invalidateQueries({ queryKey: api.quickSplits.key() }),
    ]);
  const expense = expenseQuery.data ?? null;
  const money = (value: number) =>
    formatCurrency(expense?.currency ?? 'COP', value, locale);
  const fromParticipantId =
    selectedFromId || (expense?.participants[0]?.id ?? '');
  const toParticipantId = selectedToId || (expense?.participants[1]?.id ?? '');
  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!quickSplitId || !expenseId || !expense) throw new Error('invalid');
      const nextAmount = Number(editAmount.replace(',', '.'));
      if (
        !editDescription.trim() ||
        !Number.isFinite(nextAmount) ||
        nextAmount <= 0
      )
        throw new Error('invalid');
      const enteredShares = expense.participants.map(
        (participant) =>
          Number((editShares[participant.id] ?? '').replace(',', '.')) || 0,
      );
      const shareTotal = enteredShares.reduce((sum, value) => sum + value, 0);
      const expectedTotal = editMethod === 'percentage' ? 100 : nextAmount;
      if (editMethod !== 'equal' && Math.abs(shareTotal - expectedTotal) > 0.01)
        throw new Error('invalid_split');
      await withErrorMessage(
        api.quickSplits.updateExpense.request({
          params: { id: quickSplitId, expenseId },
          payload: {
            description: editDescription.trim(),
            amount: nextAmount,
            currency: expense.currency,
            paidByParticipantId: fromParticipantId,
            splitMethod: editMethod,
            ...(editMethod === 'percentage'
              ? {
                  percentageShares: Object.fromEntries(
                    expense.participants.map((participant, index) => [
                      participant.id,
                      enteredShares[index],
                    ]),
                  ),
                }
              : {}),
            ...(editMethod === 'exact'
              ? {
                  exactShares: Object.fromEntries(
                    expense.participants.map((participant, index) => [
                      participant.id,
                      editMethod === 'exact'
                        ? enteredShares[index]
                        : nextAmount / (expense.participants?.length || 1),
                    ]),
                  ),
                }
              : {}),
            metadata: {
              ...(editCategory.trim() ? { category: editCategory.trim() } : {}),
              ...(editItems.length > 0
                ? {
                    items: editItems
                      .map((item) => ({
                        name: item.name.trim(),
                        amount: Number(item.amount.replace(',', '.')),
                      }))
                      .filter(
                        (item) => item.name.length > 0 && item.amount > 0,
                      ),
                  }
                : {}),
            },
          },
        }),
        'update_failed',
      );
    },
    onSuccess: async () => {
      await invalidateExpenses();
      setEditOpen(false);
    },
  });
  const settlementMutation = useMutation({
    mutationFn: async (amount: number) => {
      if (!quickSplitId || !expenseId || !expense) throw new Error('invalid');
      await withErrorMessage(
        api.quickSplits.settleDebt.request({
          params: { id: quickSplitId, expenseId },
          payload: {
            amount,
            currency: expense.currency,
            fromParticipantId,
            toParticipantId,
          },
        }),
        'settlement_failed',
      );
    },
    onSuccess: invalidateExpenses,
  });
  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!quickSplitId || !expenseId) throw new Error('invalid');
      await withErrorMessage(
        api.quickSplits.deleteExpense.request({
          params: { id: quickSplitId, expenseId },
        }),
        'delete_failed',
      );
    },
    onSuccess: async () => {
      await invalidateExpenses();
      router.replace(
        from === 'home' ? ('/(tabs)' as never) : ('/expenses/friends' as never),
      );
    },
  });
  async function settle() {
    const amount = Number(settlement.replace(',', '.'));
    const participants = expense?.participants ?? [];
    if (
      !quickSplitId ||
      !expenseId ||
      participants.length < 2 ||
      !fromParticipantId ||
      !toParticipantId ||
      fromParticipantId === toParticipantId ||
      !Number.isFinite(amount) ||
      amount <= 0
    )
      return;
    try {
      await settlementMutation.mutateAsync(amount);
    } catch {
      Alert.alert(t('quickSplit.settleError'), t('groups.expense.tryAgain'));
      return;
    }
    setSettlement('');
    setSettleOpen(false);
    Alert.alert(t('quickSplit.settleExpenseSuccess'));
  }
  async function remove() {
    try {
      await deleteMutation.mutateAsync();
    } catch {
      Alert.alert(t('quickSplit.deleteFailed'), t('groups.expense.tryAgain'));
    }
  }
  function openEdit() {
    if (!expense) return;
    setEditDescription(expense.description);
    setEditAmount(String(expense.amount));
    setEditMethod(
      expense.splitMethod === 'unknown' ? 'equal' : expense.splitMethod,
    );
    setEditCategory(expense.metadata?.category ?? '');
    setEditItems(
      (expense.metadata?.items ?? []).map((item) => ({
        name: item.name,
        amount: String(item.amount),
      })),
    );
    setEditShares(
      Object.fromEntries(
        expense.participants.map((participant) => [
          participant.id,
          expense.splitMethod === 'percentage'
            ? String((participant.share / expense.amount) * 100)
            : String(participant.share),
        ]),
      ),
    );
    setEditOpen(true);
  }
  const youSuffix = (userId: string | null) =>
    userId && userId === currentUserId ? ` (${t('quickSplit.you')})` : '';
  const createdAt = expense ? new Date(expense.createdAt) : null;
  return (
    <ReceiptScreen
      title={t('quickSplit.detailTitle')}
      onBack={() =>
        router.replace(
          from === 'home'
            ? ('/(tabs)' as never)
            : ('/expenses/friends' as never),
        )
      }
    >
      <ScrollView contentContainerStyle={receiptStyles.scroll}>
        {expense ? (
          <View style={receiptStyles.card}>
            <ReceiptHero
              icon={
                <HugeiconsIcon
                  icon={UserGroupIcon}
                  size={24}
                  color={colors.primary}
                />
              }
              iconBackground="#FFF1F5"
              description={expense.description}
              amount={money(expense.amount)}
              chip={
                <ReceiptChip
                  label={expense.quickSplitName}
                  color={colors.primary}
                  background="#FFF1F5"
                />
              }
              date={createdAt ? createdAt.toLocaleDateString(dateLocale) : ''}
              payer={expense.paidBy.name}
            />
            <ReceiptBody>
              <ReceiptSection title={t('quickSplit.payerLabel')}>
                <MemberLine
                  name={`${expense.paidBy.name}${youSuffix(expense.paidBy.userId)}`}
                  image={expense.paidBy.image}
                  amount={money(expense.amount)}
                />
              </ReceiptSection>
              <ReceiptSection title={t('quickSplit.splitLabel')}>
                {expense.participants.map((participant) => {
                  const participantSettlements = expense.settlements.filter(
                    (item) => item.from.id === participant.id,
                  );
                  const isExpanded =
                    expandedSettlementParticipants[participant.id];
                  const remainingSettlements = Math.max(
                    0,
                    participantSettlements.length - 2,
                  );
                  return (
                    <MemberLine
                      key={participant.id}
                      name={`${participant.name}${youSuffix(participant.userId)}`}
                      image={participant.image}
                      amount={money(participant.share)}
                      detail={(isExpanded
                        ? participantSettlements
                        : participantSettlements.slice(0, 2)
                      ).map(
                        (item) =>
                          `${t('quickSplit.settlementPaid', {
                            from: item.from.name,
                            to: item.to.name,
                          })} · ${formatCurrency(item.currency, item.amount, locale)} · ${new Date(item.createdAt).toLocaleDateString(dateLocale)}`,
                      )}
                    >
                      {remainingSettlements > 0 ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() =>
                            setExpandedSettlementParticipants((current) => ({
                              ...current,
                              [participant.id]: !isExpanded,
                            }))
                          }
                          style={styles.more}
                        >
                          <Text style={styles.moreText}>
                            {isExpanded
                              ? t('quickSplit.settlementsShowLess')
                              : t('quickSplit.settlementsShowMore', {
                                  count: remainingSettlements,
                                })}
                          </Text>
                        </Pressable>
                      ) : null}
                    </MemberLine>
                  );
                })}
              </ReceiptSection>
              {expense.metadata?.category ? (
                <ReceiptSection title={t('groups.expense.category')}>
                  <Text style={styles.copy}>{expense.metadata.category}</Text>
                </ReceiptSection>
              ) : null}
              {expense.metadata?.items?.length ? (
                <ReceiptSection title={t('quickSplit.sharedItemsTitle')}>
                  <SoftPanel>
                    {expense.metadata.items.map((item, index) => (
                      <DetailLine
                        key={`${item.name}-${String(index)}`}
                        label={item.name}
                        value={money(item.amount)}
                      />
                    ))}
                  </SoftPanel>
                </ReceiptSection>
              ) : null}
            </ReceiptBody>
            <ReceiptActions
              deleteLabel={t('quickSplit.deleteExpenseTitle')}
              onDelete={() =>
                Alert.alert(
                  t('quickSplit.deleteExpenseTitle'),
                  t('quickSplit.deleteExpenseCopy'),
                  [
                    { text: t('common.cancel'), style: 'cancel' },
                    {
                      text: t('common.delete'),
                      style: 'destructive',
                      onPress: () => void remove(),
                    },
                  ],
                )
              }
              editLabel={t('quickSplit.editExpense')}
              onEdit={openEdit}
              primaryLabel={t('quickSplit.settleExpense')}
              primaryDisabled={expense.participants.length < 2}
              onPrimary={() => setSettleOpen(true)}
            />
          </View>
        ) : (
          <Spinner color={colors.primary} />
        )}
      </ScrollView>
      <SettleDrawer
        open={settleOpen}
        onOpenChange={setSettleOpen}
        participants={expense?.participants ?? []}
        fromId={fromParticipantId}
        onFromChange={setFromParticipantId}
        toId={toParticipantId}
        onToChange={setToParticipantId}
        amount={settlement}
        onAmountChange={setSettlement}
        pending={settlementMutation.isPending}
        onSubmit={() => void settle()}
      />
      <EditDrawer
        open={editOpen}
        onOpenChange={setEditOpen}
        participants={expense?.participants ?? []}
        currency={expense?.currency ?? 'COP'}
        description={editDescription}
        onDescriptionChange={setEditDescription}
        amount={editAmount}
        onAmountChange={setEditAmount}
        category={editCategory}
        onCategoryChange={setEditCategory}
        method={editMethod}
        onMethodChange={setEditMethod}
        shares={editShares}
        onShareChange={(id, value) =>
          setEditShares((current) => ({ ...current, [id]: value }))
        }
        items={editItems}
        onItemsChange={setEditItems}
        pending={updateMutation.isPending}
        onSave={() =>
          updateMutation.mutate(undefined, {
            onError: () =>
              Alert.alert(
                t('groups.expense.updateErrorTitle'),
                t('groups.expense.tryAgain'),
              ),
          })
        }
        onEditFull={() => {
          setEditOpen(false);
          router.push({
            pathname: '/expenses/quick-split',
            params: { quickSplitId, expenseId, from: 'friends' },
          } as never);
        }}
      />
    </ReceiptScreen>
  );
}

const styles = StyleSheet.create({
  copy: { color: colors.text, fontSize: 14 },
  more: { marginLeft: 48, marginTop: 4 },
  moreText: { color: colors.foreground, fontSize: 12, fontWeight: '600' },
});
