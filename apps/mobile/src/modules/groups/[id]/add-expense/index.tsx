import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import * as Network from 'expo-network';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/ui/page-header';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { enqueueExpense } from '@/lib/offline-expense-queue';
import {
  AmountHeader,
  CurrencyDrawer,
} from '@/modules/expenses/components/currency';
import { SplitMethodDrawer } from '@/modules/expenses/components/options-drawer';
import {
  Notice,
  PageScreen,
  SubmitBar,
  SubmitButton,
} from '@/modules/expenses/components/page';
import { colors } from '@/theme';
import {
  AdvancedDetailsDrawer,
  advancedTypeLabel,
} from './advanced-details-fields';
import { CategoryDrawer } from './category-drawer';
import { CreateCategoryDrawer } from './create-category-drawer';
import {
  CategoryIcon,
  DescriptionField,
  PickerCard,
  PlaceIcon,
  TagsField,
} from './expense-details-section';
import {
  buildExpensePayload,
  emptyAdvancedDetails,
  type ExpenseAttachment,
  type SharedExpenseItem,
  type SplitMethod,
} from './expense-payload';
import {
  ExpensePayersSection,
  ExpenseSplitSection,
} from './expense-split-section';
import { toFormValues } from './form-values';

const CURRENCIES = ['COP', 'EUR', 'USD', 'GBP', 'MXN', 'BRL'] as const;

const resolveMapEmbedUrl = (url: string) =>
  api.maps.resolve
    .request({ payload: { url } })
    .then((map) => map.embedUrl ?? undefined)
    .catch(() => undefined);

const toggle = (values: readonly string[], value: string) =>
  values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];

export default function GroupExpenseCreateScreen() {
  const { id, expenseId } = useLocalSearchParams<{
    id: string;
    expenseId?: string;
  }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const isEditMode = Boolean(expenseId);
  const [editHydrated, setEditHydrated] = useState(false);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('COP');
  const [tags, setTags] = useState('');
  const [pickedIds, setSelectedIds] = useState<string[] | null>(null);
  const [categoryId, setCategoryId] = useState('');
  const [drawer, setDrawer] = useState<
    'currency' | 'category' | 'createCategory' | 'split' | 'advanced' | null
  >(null);
  const [pickedPayerIds, setPaidByIds] = useState<string[]>([]);
  const [payerValues, setPayerValues] = useState<Record<string, string>>({});
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [shareValues, setShareValues] = useState<Record<string, string>>({});
  const [sharedExpenseItems, setSharedExpenseItems] = useState<
    SharedExpenseItem[]
  >([]);
  const [lineItemDescriptions, setLineItemDescriptions] = useState<
    Record<string, string>
  >({});
  const [advanced, setAdvanced] = useState(emptyAdvancedDetails);
  const [attachment, setAttachment] = useState<ExpenseAttachment | null>(null);
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const expenseQuery = useQuery({
    ...api.groups.getExpense.queryOptions({
      params: { id: id ?? '', expenseId: expenseId ?? '' },
    }),
    enabled: Boolean(id && expenseId),
  });
  const members = groupQuery.data?.members ?? [];
  const categories = groupQuery.data?.categories ?? [];
  const isPersonal = groupQuery.data?.type === 'personal';
  const advancedDetailsEnabled =
    groupQuery.data?.advancedExpenseDetailsEnabled ?? false;
  const selectedIds = pickedIds ?? members.map((member) => member.id);
  const paidByIds =
    pickedPayerIds.length > 0
      ? pickedPayerIds
      : members[0]
        ? [members[0].id]
        : [];
  const selectedCategory = categories.find(
    (category) => category.id === categoryId,
  );
  const existingExpense = expenseQuery.data;
  if (isEditMode && existingExpense && !editHydrated) {
    const values = toFormValues(existingExpense);
    setEditHydrated(true);
    setDescription(values.description);
    setAmount(values.amount);
    setCurrency(values.currency);
    setCategoryId(values.categoryId);
    setTags(values.tags);
    setSelectedIds(values.selectedIds);
    setPaidByIds(values.paidByIds);
    setPayerValues(values.payerValues);
    setSplitMethod(values.splitMethod);
    setShareValues(values.shareValues);
    setLineItemDescriptions(values.lineItemDescriptions);
    setSharedExpenseItems(values.sharedExpenseItems);
    if (values.advanced) setAdvanced(values.advanced);
  }
  const chooseAttachment = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset?.base64) return;
    setAttachment({
      dataUrl: `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`,
      ...(asset.fileName ? { fileName: asset.fileName } : {}),
    });
  };
  const mutation = useMutation({
    mutationFn: async () => {
      if (!id) throw new Error('invalid');
      const payload = await buildExpensePayload(
        {
          description,
          amount,
          currency,
          tags,
          selectedIds,
          categoryId,
          paidByIds,
          payerValues,
          splitMethod,
          shareValues,
          sharedExpenseItems,
          lineItemDescriptions,
          advanced,
          attachment,
          advancedDetailsEnabled,
          isPersonal,
        },
        resolveMapEmbedUrl,
      );
      if (isEditMode && expenseId) {
        await api.groups.updateExpense.request({
          params: { id, expenseId },
          payload,
        });
        return { queued: false };
      }
      const network = await Network.getNetworkStateAsync();
      if (!network.isConnected || network.isInternetReachable === false) {
        await enqueueExpense(id, payload);
        return { queued: true };
      }
      await api.groups.createExpense.request({ params: { id }, payload });
      return { queued: false };
    },
    onSuccess: async (result) => {
      if (result.queued) {
        Alert.alert(
          t('groups.expense.offlineSavedTitle'),
          t('groups.expense.offlineSavedDescription'),
        );
      }
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
        queryClient.invalidateQueries({ queryKey: api.groups.key() }),
      ]);
      router.replace(`/groups/${id}` as never);
    },
  });
  const closeDrawer = (open: boolean) => {
    if (!open) setDrawer(null);
  };
  return (
    <PageScreen>
      <PageHeader
        title={
          isEditMode
            ? t('groups.expense.editExpenseTitle')
            : t('groups.expense.newExpenseTitle')
        }
        onBack={() => router.replace(`/groups/${id}` as never)}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {isEditMode && expenseQuery.isError ? (
          <View style={styles.errorBlock}>
            <Notice tone="error">{t('groups.expense.loadExpenseError')}</Notice>
            <Button onPress={() => void expenseQuery.refetch()}>
              <Text style={styles.buttonText}>{t('common.retry')}</Text>
            </Button>
          </View>
        ) : null}
        <AmountHeader
          currency={currency}
          amount={amount}
          onAmountChange={setAmount}
          onCurrencyPress={() => setDrawer('currency')}
        />
        <View style={styles.form}>
          <DescriptionField value={description} onChangeText={setDescription} />
          <PickerCard
            leading={<CategoryIcon category={selectedCategory} />}
            label={t('groups.expense.category')}
            value={
              selectedCategory?.name ?? t('groups.expense.withoutCategory')
            }
            onPress={() => setDrawer('category')}
          />
          {isPersonal ? (
            <TagsField value={tags} onChangeText={setTags} />
          ) : null}
          {advancedDetailsEnabled ? (
            <PickerCard
              leading={<PlaceIcon />}
              label={t('groups.expense.placeDetails')}
              value={
                advanced.placeName.trim() || t(advancedTypeLabel(advanced.type))
              }
              onPress={() => setDrawer('advanced')}
            />
          ) : null}
          {isPersonal ? null : (
            <>
              <ExpensePayersSection
                members={members}
                paidByIds={paidByIds}
                onTogglePayer={(memberId) =>
                  setPaidByIds(toggle(paidByIds, memberId))
                }
                payerValues={payerValues}
                onPayerValueChange={(memberId, value) =>
                  setPayerValues((current) => ({
                    ...current,
                    [memberId]: value,
                  }))
                }
              />
              <ExpenseSplitSection
                members={members}
                currency={currency}
                amount={amount}
                selectedIds={selectedIds}
                onToggleParticipant={(memberId) =>
                  setSelectedIds(toggle(selectedIds, memberId))
                }
                onToggleAll={() =>
                  setSelectedIds(
                    selectedIds.length === members.length
                      ? []
                      : members.map((member) => member.id),
                  )
                }
                splitMethod={splitMethod}
                onMethodPress={() => setDrawer('split')}
                shareValues={shareValues}
                onShareValueChange={(memberId, value) =>
                  setShareValues((current) => ({
                    ...current,
                    [memberId]: value,
                  }))
                }
                sharedItems={sharedExpenseItems}
                onSharedItemsChange={setSharedExpenseItems}
                lineItemDescriptions={lineItemDescriptions}
                onLineItemDescriptionChange={(memberId, value) =>
                  setLineItemDescriptions((current) => ({
                    ...current,
                    [memberId]: value,
                  }))
                }
              />
            </>
          )}
        </View>
      </ScrollView>
      <SubmitBar>
        <SubmitButton
          disabled={mutation.isPending}
          label={
            mutation.isPending
              ? isEditMode
                ? t('groups.expense.savingExpense')
                : t('groups.expense.addingExpense')
              : isEditMode
                ? t('common.saveChanges')
                : t('groups.detail.addExpense')
          }
          onPress={() =>
            mutation.mutate(undefined, {
              onError: () =>
                Alert.alert(
                  t('groups.expense.saveErrorTitle'),
                  t('groups.expense.saveErrorDescription'),
                ),
            })
          }
        />
      </SubmitBar>
      <CurrencyDrawer
        open={drawer === 'currency'}
        onOpenChange={closeDrawer}
        options={CURRENCIES}
        value={currency}
        onChange={setCurrency}
      />
      <SplitMethodDrawer
        open={drawer === 'split'}
        onOpenChange={closeDrawer}
        value={splitMethod}
        onChange={setSplitMethod}
      />
      <CategoryDrawer
        open={drawer === 'category'}
        onOpenChange={closeDrawer}
        categories={categories}
        value={categoryId}
        onChange={setCategoryId}
        onCreatePress={() => setDrawer('createCategory')}
      />
      <CreateCategoryDrawer
        groupId={id}
        open={drawer === 'createCategory'}
        onOpenChange={closeDrawer}
        onCreated={setCategoryId}
      />
      {advancedDetailsEnabled ? (
        <AdvancedDetailsDrawer
          open={drawer === 'advanced'}
          onOpenChange={closeDrawer}
          value={advanced}
          onChange={setAdvanced}
          hasAttachment={Boolean(attachment)}
          onChooseAttachment={() => void chooseAttachment()}
        />
      ) : null}
    </PageScreen>
  );
}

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
