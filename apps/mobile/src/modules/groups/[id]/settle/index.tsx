import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { formatCurrency, useI18n } from '@/lib/i18n';
import {
  SolidProgress,
  StepHeader,
} from '@/modules/groups/new/components/step-header';
import { colors, shadows } from '@/theme';
import { DebtSection, type SettleOption } from './components/debt-section';
import { SettleAmountStep } from './components/settle-amount-step';

export default function GroupSettleScreen() {
  const { id, settlementExpenseId } = useLocalSearchParams<{
    id: string;
    settlementExpenseId?: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t, locale } = useI18n();
  const [step, setStep] = useState<1 | 2>(settlementExpenseId ? 2 : 1);
  const [selectedKey, setSelectedKey] = useState('');
  const [amountInput, setAmountInput] = useState<string | null>(null);
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const settlementExpenseQuery = useQuery({
    ...api.groups.getExpense.queryOptions({
      params: { id: id ?? '', expenseId: settlementExpenseId ?? '' },
    }),
    enabled: Boolean(id && settlementExpenseId),
  });
  const group = groupQuery.data;
  const me = group?.myMembership;
  const options = useMemo<SettleOption[]>(() => {
    if (!group || !me) return [];
    return [
      ...group.directDebts.map((item) => ({
        key: `${me.id}:${item.toMemberId}:${item.currency}`,
        fromMemberId: me.id,
        fromName: me.name,
        toMemberId: item.toMemberId,
        toName: item.toName,
        amount: item.amount,
        currency: item.currency,
      })),
      ...group.directCredits.map((item) => ({
        key: `${item.fromMemberId}:${me.id}:${item.currency}`,
        fromMemberId: item.fromMemberId,
        fromName: item.fromName,
        toMemberId: me.id,
        toName: me.name,
        amount: item.amount,
        currency: item.currency,
      })),
    ];
  }, [group, me]);
  const selected =
    options.find((item) => item.key === selectedKey) ?? options[0];
  const settlementExpense = settlementExpenseQuery.data ?? null;
  const editingOption: SettleOption | undefined =
    settlementExpense?.isSettlement
      ? (() => {
          const participant = settlementExpense.participants[0];
          if (!participant || !settlementExpense.paidBy) return undefined;
          const key = `${settlementExpense.paidBy.id}:${participant.memberId}:${settlementExpense.currency}`;
          const pendingDebt =
            options.find((option) => option.key === key)?.amount ?? 0;
          return {
            key,
            fromMemberId: settlementExpense.paidBy.id,
            fromName: settlementExpense.paidBy.name,
            toMemberId: participant.memberId,
            toName: participant.name,
            amount: pendingDebt + settlementExpense.amount,
            currency: settlementExpense.currency,
          };
        })()
      : undefined;
  const activeOption = settlementExpenseId ? editingOption : selected;
  const amount = amountInput ?? String(activeOption?.amount ?? '');
  const goToGroup = () => router.replace(`/groups/${id}` as never);
  const invalidateGroup = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      queryClient.invalidateQueries({ queryKey: api.groups.key() }),
    ]);
  const mutation = useMutation({
    mutationFn: async () => {
      const value = Number(amount.replace(',', '.'));
      const option = settlementExpenseId ? activeOption : selected;
      if (
        !option ||
        !Number.isFinite(value) ||
        value <= 0 ||
        value > option.amount
      )
        throw new Error('invalid');
      return api.groups.settleDebt.request({
        params: { id: id ?? '' },
        payload: {
          fromMemberId: option.fromMemberId,
          toMemberId: option.toMemberId,
          amount: value,
          currency: option.currency,
        },
      });
    },
    onSuccess: async () => {
      await invalidateGroup();
      goToGroup();
    },
  });
  const updateMutation = useMutation({
    mutationFn: async () => {
      if (!settlementExpenseId || !activeOption) throw new Error('invalid');
      const value = Number(amount.replace(',', '.'));
      return api.groups.updateExpense.request({
        params: { id: id ?? '', expenseId: settlementExpenseId },
        payload: {
          description: `Liquidación: ${activeOption.fromName} → ${activeOption.toName}`,
          amount: value,
          currency: activeOption.currency,
          paidById: activeOption.fromMemberId,
          participantIds: [activeOption.toMemberId],
          splitMethod: 'exact',
          exactShares: { [activeOption.toMemberId]: value },
        },
      });
    },
    onSuccess: async () => {
      await invalidateGroup();
      goToGroup();
    },
  });
  const isSaving = mutation.isPending || updateMutation.isPending;
  const counterpartOf = (option: SettleOption) => {
    const counterpartId =
      option.fromMemberId === me?.id ? option.toMemberId : option.fromMemberId;
    const member = group?.members.find((item) => item.id === counterpartId);
    return {
      name:
        member?.name ??
        (option.fromMemberId === me?.id ? option.toName : option.fromName),
      image: member?.image ?? null,
    };
  };
  const selectOption = (option: SettleOption) => {
    setSelectedKey(option.key);
    setAmountInput(null);
    setStep(2);
  };
  const submit = () =>
    settlementExpenseId
      ? updateMutation.mutate(undefined, {
          onError: () => Alert.alert(t('groups.settle.updateSettlementFailed')),
        })
      : mutation.mutate(undefined, {
          onError: () =>
            Alert.alert(
              t('groups.settle.settleFailed'),
              t('groups.settle.amountExceeded'),
            ),
        });
  const isLoading = groupQuery.isLoading || settlementExpenseQuery.isLoading;
  const isError = groupQuery.isError || settlementExpenseQuery.isError;
  const hasNothingToSettle = options.length === 0 && !editingOption;
  const isAmountStep = step === 2 && Boolean(activeOption);

  return (
    <SafeAreaView style={styles.screen}>
      <StepHeader
        stepLabel={t('groups.settle.stepOf', {
          current: isAmountStep ? 2 : 1,
          total: 2,
        })}
        title={t('groups.settle.title')}
        backLabel={t('common.back')}
        onBack={() =>
          isAmountStep && !settlementExpenseId ? setStep(1) : goToGroup()
        }
      >
        <SolidProgress value={isAmountStep ? 1 : 0.5} />
      </StepHeader>
      {isLoading ? (
        <View style={styles.centered}>
          <Spinner color={colors.primary} />
          <Text style={styles.muted}>
            {settlementExpenseId
              ? t('groups.settle.loadingSettlement')
              : t('groups.settle.loadingDebts')}
          </Text>
        </View>
      ) : isError ? (
        <View style={styles.errorState}>
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>
              {settlementExpenseId
                ? t('groups.settle.loadSettlementError')
                : t('groups.settle.loadGroupError')}
            </Text>
          </View>
          <Button
            variant="outline"
            size="lg"
            onPress={() => {
              void groupQuery.refetch();
              if (settlementExpenseId) void settlementExpenseQuery.refetch();
            }}
          >
            <Text style={styles.outlineText}>{t('common.retry')}</Text>
          </Button>
        </View>
      ) : hasNothingToSettle ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>
              {t('groups.settle.noDebtsTitle')}
            </Text>
            <Text style={styles.emptyCopy}>
              {t('groups.settle.noDebtsCopy')}
            </Text>
          </View>
        </View>
      ) : isAmountStep && activeOption ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <SettleAmountStep
            currency={activeOption.currency}
            amount={amount}
            placeholder={String(activeOption.amount)}
            counterpart={counterpartOf(activeOption)}
            submitLabel={
              isSaving
                ? t(
                    settlementExpenseId
                      ? 'groups.settle.saving'
                      : 'groups.settle.settling',
                  )
                : t(
                    settlementExpenseId
                      ? 'groups.settle.save'
                      : 'groups.settle.settle',
                  )
            }
            submitDisabled={isSaving}
            onAmountChange={setAmountInput}
            onChangeCounterpart={
              settlementExpenseId ? undefined : () => setStep(1)
            }
            onSubmit={submit}
          />
        </KeyboardAvoidingView>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          <DebtSection
            title={t('groups.settle.oweOthers')}
            items={options.filter(
              (option) => option.fromMemberId === me?.id && option.amount > 0,
            )}
            tone="owing"
            counterpartOf={counterpartOf}
            amountLabelOf={(option) =>
              t('groups.settle.youOwe', {
                amount: formatCurrency(option.currency, option.amount, locale),
              })
            }
            onSelect={selectOption}
          />
          <DebtSection
            title={t('groups.settle.owedToYou')}
            items={options.filter(
              (option) => option.toMemberId === me?.id && option.amount > 0,
            )}
            tone="owed"
            counterpartOf={counterpartOf}
            amountLabelOf={(option) =>
              t('groups.settle.owesYou', {
                amount: formatCurrency(option.currency, option.amount, locale),
              })
            }
            onSelect={selectOption}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  flex: { flex: 1 },
  centered: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  muted: { color: colors.muted, fontSize: 14 },
  errorState: {
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorText: { color: '#B91C1C', fontSize: 14 },
  outlineText: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  emptyState: { flex: 1, justifyContent: 'center', paddingHorizontal: 16 },
  emptyCard: {
    ...shadows.card,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  emptyTitle: {
    color: colors.heading,
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptyCopy: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  list: { gap: 20, paddingBottom: 24, paddingHorizontal: 16, paddingTop: 16 },
});
