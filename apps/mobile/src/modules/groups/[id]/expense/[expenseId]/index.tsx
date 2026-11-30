import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { readCachedGroupExpenses } from '@/lib/group-expense-cache';
import { formatCurrency, useI18n } from '@/lib/i18n';
import {
  ReceiptActions,
  ReceiptHero,
  ReceiptScreen,
  receiptStyles,
} from '@/modules/expenses/components/receipt';
import { colors } from '@/theme';
import { ExpenseReceipt } from './expense-receipt';
import { QuickEditDrawer } from './quick-edit-drawer';
import { toExpenseUpdatePayload } from './update-payload';

export default function GroupExpenseDetailScreen() {
  const { id, expenseId } = useLocalSearchParams<{
    id: string;
    expenseId: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, locale } = useI18n();
  const [editOpen, setEditOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('COP');
  const expenseQuery = useQuery({
    ...api.groups.getExpense.queryOptions({
      params: { id: id ?? '', expenseId: expenseId ?? '' },
    }),
    enabled: Boolean(id && expenseId),
  });
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const cachedExpenseQuery = useQuery({
    queryKey: ['cached-group-expenses', id],
    enabled: Boolean(id && expenseId),
    queryFn: () => readCachedGroupExpenses(id ?? ''),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const deleteMutation = useMutation({
    mutationFn: () =>
      api.groups.removeExpense.request({
        params: { id: id ?? '', expenseId: expenseId ?? '' },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
        queryClient.invalidateQueries({ queryKey: api.groups.key() }),
      ]);
      router.replace(`/groups/${id}` as never);
    },
  });
  const updateMutation = useMutation({
    mutationFn: async () => {
      const parsedAmount = Number(amount.replace(',', '.'));
      if (
        !description.trim() ||
        !Number.isFinite(parsedAmount) ||
        parsedAmount <= 0
      ) {
        throw new Error('invalid');
      }
      return api.groups.updateExpense.request({
        params: { id: id ?? '', expenseId: expenseId ?? '' },
        payload: toExpenseUpdatePayload(expense, {
          description: description.trim(),
          amount: parsedAmount,
          currency,
        }),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
        queryClient.invalidateQueries({ queryKey: api.groups.key() }),
      ]);
      setEditOpen(false);
    },
  });
  const expense = expenseQuery.data ?? null;
  const cachedExpense = cachedExpenseQuery.data?.find(
    (item) => item.id === expenseId,
  );
  const members = groupQuery.data?.members ?? [];
  const openQuickEdit = () => {
    if (!expense) return;
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setCurrency(expense.currency);
    setEditOpen(true);
  };
  const editFull = () => {
    setEditOpen(false);
    router.push({
      pathname: '/groups/[id]/add-expense',
      params: { id, expenseId },
    } as never);
  };
  const confirmDelete = () => {
    if (!expense) return;
    Alert.alert(
      expense.isSettlement
        ? t('groups.detail.deleteSettlementTitle')
        : t('groups.expense.deleteExpenseTitle'),
      t('groups.expense.deleteEntryCopy'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () =>
            deleteMutation.mutate(undefined, {
              onError: () =>
                Alert.alert(
                  t('groups.expense.deleteErrorTitle'),
                  t('groups.expense.tryAgain'),
                ),
            }),
        },
      ],
    );
  };
  return (
    <ReceiptScreen
      title={t('groups.detail.expenseDetailTitle')}
      onBack={() => router.replace(`/groups/${id}` as never)}
    >
      <ScrollView contentContainerStyle={receiptStyles.scroll}>
        {!expense && cachedExpense ? (
          <View style={receiptStyles.card}>
            <ReceiptHero
              icon={<Text style={styles.emoji}>🧾</Text>}
              iconBackground="#F0FDFA"
              description={cachedExpense.description}
              amount={formatCurrency(
                cachedExpense.currency,
                cachedExpense.amount,
                locale,
              )}
              date=""
              payer=""
            />
            <Text style={styles.offline}>
              {t('groups.expense.offlineExpenseCopy')}
            </Text>
          </View>
        ) : !expense ? (
          <Spinner color={colors.primary} />
        ) : (
          <View style={receiptStyles.card}>
            <ExpenseReceipt expense={expense} members={members} />
            <ReceiptActions
              deleteLabel={
                expense.isSettlement
                  ? t('groups.detail.deleteSettlementTitle')
                  : t('groups.expense.deleteExpenseTitle')
              }
              onDelete={confirmDelete}
              editLabel={t('groups.expense.quickEdit')}
              onEdit={openQuickEdit}
              primaryLabel={
                expense.isSettlement
                  ? t('groups.detail.editSettlement')
                  : t('groups.detail.editExpense')
              }
              primaryDisabled={deleteMutation.isPending}
              onPrimary={() =>
                expense.isSettlement
                  ? router.push(
                      `/groups/${id}/settle?settlementExpenseId=${expenseId}` as never,
                    )
                  : editFull()
              }
            />
          </View>
        )}
      </ScrollView>
      <QuickEditDrawer
        open={editOpen}
        onOpenChange={setEditOpen}
        description={description}
        onDescriptionChange={setDescription}
        amount={amount}
        onAmountChange={setAmount}
        currency={currency}
        onCurrencyChange={setCurrency}
        pending={updateMutation.isPending}
        onEditFull={editFull}
        onSave={() =>
          updateMutation.mutate(undefined, {
            onError: () =>
              Alert.alert(
                t('groups.expense.updateErrorTitle'),
                t('groups.expense.tryAgain'),
              ),
          })
        }
      />
    </ReceiptScreen>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 24 },
  offline: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    paddingBottom: 24,
    paddingHorizontal: 20,
    textAlign: 'center',
  },
});
