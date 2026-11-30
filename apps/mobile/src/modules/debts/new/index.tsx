import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api, withErrorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { DebtPage } from '../components/debt-page';
import { debtPalette } from '../components/styles';
import { UserSuggestions } from '../components/user-suggestions';
import { today } from '../format';

const createAmountDraft = () => ({
  id: `${Date.now()}-${Math.random()}`,
  value: '',
  loanDate: today(),
});

export default function DebtCreateScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [debtName, setDebtName] = useState('');
  const [person, setPerson] = useState('');
  const [counterpartyId, setCounterpartyId] = useState<string>();
  const [amounts, setAmounts] = useState(() => [createAmountDraft()]);
  const [direction, setDirection] = useState<'lent' | 'borrowed'>('lent');
  const [interest, setInterest] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [description, setDescription] = useState('');
  const searchQuery = useQuery({
    ...api.users.search.queryOptions({ query: { query: person.trim() } }),
    enabled: person.trim().length > 1 && !counterpartyId,
  });
  const mutation = useMutation({
    mutationFn: async () => {
      const parsedAmounts = amounts
        .map((item) => ({
          amount: Number(item.value.replace(',', '.')),
          loanDate: new Date(item.loanDate),
        }))
        .filter((item) => Number.isFinite(item.amount) && item.amount > 0);
      const principalAmount = parsedAmounts.reduce(
        (total, item) => total + item.amount,
        0,
      );
      const parsedInterest = interest
        ? Number(interest.replace(',', '.'))
        : undefined;
      if (
        !debtName.trim() ||
        !person.trim() ||
        !Number.isFinite(principalAmount) ||
        principalAmount <= 0 ||
        (parsedInterest !== undefined &&
          (!Number.isFinite(parsedInterest) || parsedInterest < 0))
      )
        throw new Error('invalid');
      await withErrorMessage(
        api.debts.create.request({
          payload: {
            name: debtName.trim(),
            counterpartyName: person.trim(),
            ...(counterpartyId ? { counterpartyId } : {}),
            direction,
            principalAmount,
            amounts: parsedAmounts,
            interestType: parsedInterest !== undefined ? 'percentage' : 'none',
            ...(parsedInterest !== undefined
              ? { interestValue: parsedInterest }
              : {}),
            currency: 'COP',
            ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
            ...(description.trim() ? { description: description.trim() } : {}),
          },
        }),
        'failed',
      );
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: api.debts.key() }),
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      ]);
      router.replace('/debts' as never);
    },
  });
  const updateAmount = (
    index: number,
    patch: Partial<ReturnType<typeof createAmountDraft>>,
  ) =>
    setAmounts((current) =>
      current.map((entry, entryIndex) =>
        entryIndex === index ? { ...entry, ...patch } : entry,
      ),
    );
  return (
    <DebtPage>
      <PageHeader
        title={t('debts.newTitle')}
        onBack={() => router.replace('/debts' as never)}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View>
          <Text style={styles.title}>{t('debts.newTitle')}</Text>
          <Text style={styles.subtitle}>{t('debts.namePlaceholder')}</Text>
        </View>
        <Input
          value={debtName}
          onChangeText={setDebtName}
          placeholder={t('debts.namePlaceholder')}
          style={styles.input}
        />
        <View>
          <Input
            value={person}
            onChangeText={(value) => {
              setPerson(value);
              setCounterpartyId(undefined);
            }}
            placeholder={t('debts.personPlaceholder')}
            style={styles.input}
          />
          {counterpartyId ? null : (
            <UserSuggestions
              users={searchQuery.data?.data ?? []}
              onSelect={(user) => {
                setCounterpartyId(user.id);
                setPerson(user.name);
              }}
            />
          )}
        </View>
        {amounts.map((item, index) => (
          <View key={item.id} style={styles.amountRow}>
            <Input
              value={item.value}
              onChangeText={(value) => updateAmount(index, { value })}
              keyboardType="decimal-pad"
              placeholder={t('debts.amountPlaceholder')}
              style={[styles.input, styles.amountInput]}
            />
            <Input
              value={item.loanDate}
              onChangeText={(loanDate) => updateAmount(index, { loanDate })}
              placeholder={t('debts.datePlaceholder')}
              accessibilityLabel={t('debts.amountDate')}
              style={[styles.input, styles.dateInput]}
            />
            {amounts.length > 1 ? (
              <Pressable
                onPress={() =>
                  setAmounts((current) =>
                    current.filter((_, entryIndex) => entryIndex !== index),
                  )
                }
                style={styles.remove}
              >
                <Text style={styles.removeText}>{t('debts.removeAmount')}</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
        <Pressable
          onPress={() =>
            setAmounts((current) => [...current, createAmountDraft()])
          }
          style={styles.addAmount}
        >
          <Text style={styles.addAmountText}>+ {t('debts.addAmount')}</Text>
        </Pressable>
        <View style={styles.directions}>
          {(['lent', 'borrowed'] as const).map((value) => (
            <Pressable
              key={value}
              onPress={() => setDirection(value)}
              style={[
                styles.direction,
                direction === value && styles.directionActive,
              ]}
            >
              <Text style={styles.directionText}>
                {t(value === 'lent' ? 'debts.lent' : 'debts.borrowed')}
              </Text>
            </Pressable>
          ))}
        </View>
        <Input
          value={interest}
          onChangeText={setInterest}
          keyboardType="decimal-pad"
          placeholder={t('debts.interestPlaceholder')}
          style={styles.input}
        />
        <Input
          value={dueDate}
          onChangeText={setDueDate}
          placeholder={t('debts.dueDate')}
          style={styles.input}
        />
        <Input
          value={description}
          onChangeText={setDescription}
          multiline
          placeholder={t('debts.descriptionPlaceholder')}
          style={[styles.input, styles.textarea]}
        />
      </ScrollView>
      <View style={styles.footer}>
        <Button
          size="lg"
          disabled={mutation.isPending}
          onPress={() =>
            mutation.mutate(undefined, {
              onError: () =>
                Alert.alert(t('debts.createError'), t('common.retry')),
            })
          }
        >
          {mutation.isPending ? (
            <Spinner color={colors.primaryForeground} />
          ) : (
            <Text style={styles.submitText}>{t('debts.save')}</Text>
          )}
        </Button>
      </View>
    </DebtPage>
  );
}

const styles = StyleSheet.create({
  content: { gap: 16, paddingBottom: 16, paddingHorizontal: 16 },
  title: { color: '#111827', fontSize: 24, fontWeight: '600' },
  subtitle: { color: '#6B7280', fontSize: 14, marginTop: 4 },
  input: {
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: radii['2xl'],
    color: debtPalette.ink,
    fontSize: 16,
    height: 56,
  },
  amountRow: { flexDirection: 'row', gap: 8 },
  amountInput: { flex: 1 },
  dateInput: { fontSize: 14, paddingHorizontal: 12, width: 144 },
  remove: { justifyContent: 'center', paddingHorizontal: 12 },
  removeText: { color: '#6B7280', fontSize: 14 },
  addAmount: { alignSelf: 'flex-start' },
  addAmountText: { color: colors.primary, fontSize: 14, fontWeight: '500' },
  directions: { flexDirection: 'row', gap: 12 },
  direction: {
    alignItems: 'center',
    borderColor: '#E5E7EB',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    flex: 1,
    justifyContent: 'center',
    minHeight: 56,
    paddingHorizontal: 12,
  },
  directionActive: {
    backgroundColor: 'rgba(222, 3, 77, 0.05)',
    borderColor: colors.primary,
  },
  directionText: { color: debtPalette.ink, fontSize: 14, textAlign: 'center' },
  textarea: {
    height: 96,
    paddingVertical: 12,
    textAlignVertical: 'top',
  },
  footer: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '500',
  },
});
