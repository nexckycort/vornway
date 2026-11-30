import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { authClient } from '@/lib/auth-client';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { useUsernameRequirement } from '../../username/use-username-requirement';
import { AmountHeader, CurrencyDrawer } from '../components/currency';
import { SplitMethodDrawer } from '../components/options-drawer';
import {
  Notice,
  PageScreen,
  SubmitBar,
  SubmitButton,
} from '../components/page';
import {
  FriendResults,
  FriendSearchField,
  GroupNameField,
  QuickSplitDetails,
  QuickSplitParticipants,
} from './sections';
import {
  type Currency,
  createQuickSplitExpense,
  type ParticipantData,
  type SharedItem,
  type SplitMethod,
  toCurrency,
  toSplitMethod,
  updateQuickSplitExpense,
} from './submit';

export default function ExpenseCreateScreen() {
  const params = useLocalSearchParams<{
    from?: 'friends' | 'home';
    participants?: string;
    participantData?: string;
    quickSplitId?: string;
    expenseId?: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const { data: session } = authClient.useSession();
  const { ensureUsername, usernameDialog } = useUsernameRequirement();
  const ownerName =
    (
      session as { user?: { name?: string | null } } | null
    )?.user?.name?.trim() || t('quickSplit.you');
  const currentUserId = (session as { user?: { id?: string | null } } | null)
    ?.user?.id;
  const isEditMode = Boolean(params.quickSplitId && params.expenseId);
  const [groupName, setGroupName] = useState('');
  const [participants, setParticipants] = useState(params.participants ?? '');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<Currency>('COP');
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [shareValues, setShareValues] = useState<Record<string, string>>({});
  const [payerIndex, setPayerIndex] = useState('0');
  const [participantData, setParticipantData] = useState(() =>
    parseParticipantData(params.participantData, params.participants),
  );
  const [editParticipantIds, setEditParticipantIds] = useState<string[]>([]);
  const [editHydrated, setEditHydrated] = useState(false);
  const [friendSearch, setFriendSearch] = useState('');
  const [debouncedFriendSearch, setDebouncedFriendSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sharedItems, setSharedItems] = useState<SharedItem[]>([]);
  const [drawer, setDrawer] = useState<'currency' | 'split' | null>(null);
  const expenseQuery = useQuery({
    ...api.quickSplits.expenseDetail.queryOptions({
      params: {
        id: params.quickSplitId ?? '',
        expenseId: params.expenseId ?? '',
      },
    }),
    enabled: isEditMode,
  });
  const usersQuery = useQuery({
    ...api.users.search.queryOptions({
      query: { query: debouncedFriendSearch },
    }),
    enabled: debouncedFriendSearch.length > 1,
  });
  useEffect(() => {
    const timeout = setTimeout(
      () => setDebouncedFriendSearch(friendSearch.trim()),
      250,
    );
    return () => clearTimeout(timeout);
  }, [friendSearch]);
  const friendNames = namesFromInput(participants);
  const splitParticipants = [ownerName, ...friendNames];
  const editExpense = expenseQuery.data;
  if (isEditMode && editExpense && !editHydrated) {
    const expense = editExpense;

    const owner =
      expense.participants.find(
        (participant) =>
          participant.userId && participant.userId === currentUserId,
      ) ?? expense.participants[0];
    const orderedParticipants = owner
      ? [
          owner,
          ...expense.participants.filter(
            (participant) => participant.id !== owner.id,
          ),
        ]
      : expense.participants;
    const friends = orderedParticipants.filter(
      (participant) => participant.id !== owner?.id,
    );

    setGroupName(expense.quickSplitName);
    setDescription(expense.description);
    setAmount(String(expense.amount));
    setCurrency(toCurrency(expense.currency));
    setParticipants(friends.map((participant) => participant.name).join(', '));
    setParticipantData(
      friends.map((participant) => ({
        name: participant.name,
        ...(participant.userId ? { userId: participant.userId } : {}),
      })),
    );
    setEditParticipantIds(
      orderedParticipants.map((participant) => participant.id),
    );
    setPayerIndex(
      String(
        Math.max(
          0,
          orderedParticipants.findIndex(
            (participant) => participant.id === expense.paidBy.id,
          ),
        ),
      ),
    );
    const method = toSplitMethod(expense.splitMethod);
    setSplitMethod(method);
    setShareValues(
      Object.fromEntries(
        orderedParticipants.map((participant, index) => [
          String(index),
          method === 'percentage'
            ? String((participant.share / expense.amount) * 100)
            : method === 'exact'
              ? String(participant.share)
              : '',
        ]),
      ),
    );
    setCategory(expense.metadata?.category ?? '');
    setSharedItems(
      (expense.metadata?.items ?? []).map((item) => ({
        name: item.name,
        amount: String(item.amount),
      })),
    );
    setEditHydrated(true);
  }
  const mutation = useMutation({
    mutationFn: async () => {
      const draft = {
        description,
        amount: Number(amount.replace(',', '.')),
        splitMethod,
        shareValues,
        category,
        sharedItems,
        payerIndex,
      };
      const expense = expenseQuery.data;
      if (isEditMode) {
        if (!expense) throw new Error('invalid');
        return updateQuickSplitExpense({
          ...draft,
          expense,
          participantIds: editParticipantIds,
        });
      }
      if (friendNames.length === 0) throw new Error('invalid');
      return createQuickSplitExpense({
        ...draft,
        name: groupName.trim() || description.trim(),
        currency,
        friends: friendNames.map((name) => {
          const registered = participantData.find(
            (participant) => participant.name === name,
          );
          return {
            name,
            ...(registered?.userId ? { userId: registered.userId } : {}),
          };
        }),
      });
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
        queryClient.invalidateQueries({ queryKey: api.quickSplits.key() }),
      ]);
      router.replace(
        (params.from === 'friends' ? '/expenses/friends' : '/(tabs)') as never,
      );
    },
  });

  async function submitExpense() {
    if (!isEditMode && !(await ensureUsername())) return;
    mutation.mutate(undefined, {
      onError: () =>
        Alert.alert(
          t('quickSplit.createError'),
          t('groups.expense.saveErrorDescription'),
        ),
    });
  }

  function addFriend(friend: ParticipantData) {
    const currentNames = namesFromInput(participants);
    if (!currentNames.includes(friend.name)) {
      setParticipants([...currentNames, friend.name].join(', '));
      setParticipantData((current) => [...current, friend]);
    }
    setFriendSearch('');
  }

  function removeFriend(name: string) {
    setParticipants(friendNames.filter((item) => item !== name).join(', '));
    setParticipantData((current) =>
      current.filter((item) => item.name !== name),
    );
  }

  return (
    <PageScreen>
      <PageHeader
        title={isEditMode ? t('quickSplit.editExpense') : t('quickSplit.title')}
        onBack={() =>
          router.replace(
            (params.from === 'friends'
              ? '/expenses/friends'
              : '/(tabs)') as never,
          )
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {isEditMode && expenseQuery.isLoading ? (
          <Spinner color={colors.primary} />
        ) : null}
        {isEditMode && expenseQuery.isError ? (
          <View style={styles.errorBlock}>
            <Notice tone="error">{t('groups.expense.loadExpenseError')}</Notice>
            <Button onPress={() => void expenseQuery.refetch()}>
              <Text style={styles.buttonText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : null}
        <AmountHeader
          eyebrow={isEditMode ? undefined : t('quickSplit.step')}
          currency={currency}
          amount={amount}
          onAmountChange={setAmount}
          onCurrencyPress={() => setDrawer('currency')}
        />
        <View style={styles.form}>
          <QuickSplitDetails
            description={description}
            onDescriptionChange={setDescription}
            category={category}
            onCategoryChange={setCategory}
          >
            {isEditMode ? null : (
              <>
                <GroupNameField value={groupName} onChangeText={setGroupName} />
                <FriendSearchField
                  value={friendSearch}
                  onChangeText={setFriendSearch}
                />
              </>
            )}
          </QuickSplitDetails>
          {isEditMode ? null : (
            <FriendResults
              query={friendSearch}
              results={usersQuery.data?.data ?? []}
              currentUserId={currentUserId}
              onAdd={addFriend}
            />
          )}
          <QuickSplitParticipants
            friendNames={friendNames}
            onRemoveFriend={isEditMode ? undefined : removeFriend}
            people={splitParticipants.map((name, index) => ({
              name,
              isCurrentUser: index === 0,
            }))}
            payerIndex={payerIndex}
            onPayerChange={setPayerIndex}
            splitMethod={splitMethod}
            onMethodPress={() => setDrawer('split')}
            currency={currency}
            amount={amount}
            shareValues={shareValues}
            onShareValueChange={(index, value) =>
              setShareValues((current) => ({ ...current, [index]: value }))
            }
            sharedItems={sharedItems}
            onSharedItemsChange={setSharedItems}
            editingIn={
              isEditMode ? expenseQuery.data?.quickSplitName : undefined
            }
          />
        </View>
      </ScrollView>
      <SubmitBar>
        <SubmitButton
          disabled={
            mutation.isPending ||
            (isEditMode && (expenseQuery.isLoading || !expenseQuery.data))
          }
          label={
            mutation.isPending
              ? isEditMode
                ? t('quickSplit.savePending')
                : t('quickSplit.submitPending')
              : isEditMode
                ? t('quickSplit.save')
                : t('quickSplit.submit')
          }
          onPress={() => void submitExpense()}
        />
      </SubmitBar>
      <CurrencyDrawer
        open={drawer === 'currency'}
        onOpenChange={(open) => setDrawer(open ? 'currency' : null)}
        options={CURRENCIES}
        value={currency}
        onChange={(value) => setCurrency(toCurrency(value))}
      />
      <SplitMethodDrawer
        open={drawer === 'split'}
        onOpenChange={(open) => setDrawer(open ? 'split' : null)}
        value={splitMethod}
        onChange={setSplitMethod}
      />
      {usernameDialog}
    </PageScreen>
  );
}

const CURRENCIES = ['COP', 'USD', 'EUR'] as const;

const styles = StyleSheet.create({
  content: { paddingBottom: 32, paddingHorizontal: 16 },
  form: { gap: 20, paddingHorizontal: 8 },
  errorBlock: { gap: 12, marginBottom: 16 },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});

function namesFromInput(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseParticipantData(
  value?: string,
  fallback?: string,
): ParticipantData[] {
  if (value) {
    try {
      const parsed = JSON.parse(value) as unknown;
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (item) =>
            typeof item === 'object' &&
            item !== null &&
            typeof (item as ParticipantData).name === 'string',
        )
      ) {
        return parsed as ParticipantData[];
      }
    } catch {
      // Fall through to the text input when params are malformed.
    }
  }

  return namesFromInput(fallback ?? '').map((name) => ({ name }));
}
