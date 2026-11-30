import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { api, withErrorMessage } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { today } from '../format';
import { Field } from './debt-page';
import { DirectionToggle } from './direction-toggle';
import { debtFormStyles, debtPalette } from './styles';
import { UserSuggestions } from './user-suggestions';

export function CreateDebtDrawer({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [person, setPerson] = useState('');
  const [counterpartyId, setCounterpartyId] = useState<string>();
  const [amount, setAmount] = useState('');
  const [direction, setDirection] = useState<'lent' | 'borrowed'>('lent');
  const [loanDate, setLoanDate] = useState(today);
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const userSearch = useQuery({
    ...api.users.search.queryOptions({ query: { query: person.trim() } }),
    enabled: person.trim().length > 1 && !counterpartyId,
  });
  const createMutation = useMutation({
    mutationFn: async () => {
      const value = Number(amount.replace(',', '.'));
      if (
        !name.trim() ||
        !person.trim() ||
        !Number.isFinite(value) ||
        value <= 0
      )
        throw new Error('invalid');
      await withErrorMessage(
        api.debts.create.request({
          payload: {
            name: name.trim(),
            counterpartyName: person.trim(),
            ...(counterpartyId ? { counterpartyId } : {}),
            direction,
            principalAmount: value,
            amounts: [{ amount: value, loanDate: new Date(loanDate) }],
            interestType: 'none',
            currency: 'COP',
            ...(dueDate ? { dueDate: new Date(dueDate) } : {}),
            ...(note.trim() ? { description: note.trim() } : {}),
          },
        }),
        'create_failed',
      );
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: api.debts.key() }),
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
      ]);
      onOpenChange(false);
      setName('');
      setPerson('');
      setCounterpartyId(undefined);
      setAmount('');
      setDirection('lent');
      setLoanDate(today());
      setDueDate('');
      setNote('');
    },
  });
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent style={styles.drawer}>
        <DrawerHeader>
          <DrawerTitle>{t('debts.newTitle')}</DrawerTitle>
        </DrawerHeader>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={debtFormStyles.fields}
          keyboardShouldPersistTaps="handled"
        >
          <Field label={t('debts.namePlaceholder')}>
            <Input
              value={name}
              onChangeText={setName}
              style={debtFormStyles.input}
            />
          </Field>
          <Field label={t('debts.personPlaceholder')}>
            <Input
              value={person}
              onChangeText={(value) => {
                setPerson(value);
                setCounterpartyId(undefined);
              }}
              style={debtFormStyles.input}
            />
            {counterpartyId ? null : (
              <UserSuggestions
                users={userSearch.data?.data ?? []}
                onSelect={(user) => {
                  setCounterpartyId(user.id);
                  setPerson(user.name);
                }}
              />
            )}
          </Field>
          <DirectionToggle value={direction} onChange={setDirection} />
          <Field label={t('debts.amountPlaceholder')}>
            <Input
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
              style={[debtFormStyles.input, debtFormStyles.amountInput]}
            />
          </Field>
          <Field label={t('debts.amountDate')}>
            <Input
              value={loanDate}
              onChangeText={setLoanDate}
              placeholder={t('debts.datePlaceholder')}
              style={debtFormStyles.input}
            />
          </Field>
          <Field label={t('debts.dueDate')}>
            <Input
              value={dueDate}
              onChangeText={setDueDate}
              placeholder={t('debts.datePlaceholder')}
              style={debtFormStyles.input}
            />
          </Field>
          <Field label={t('debts.descriptionPlaceholder')}>
            <Input
              value={note}
              onChangeText={setNote}
              multiline
              style={[debtFormStyles.input, debtFormStyles.textarea]}
            />
          </Field>
        </ScrollView>
        <DrawerFooter style={styles.footer}>
          <Button
            style={debtFormStyles.submit}
            disabled={createMutation.isPending}
            onPress={() =>
              createMutation.mutate(undefined, {
                onError: () =>
                  Alert.alert(t('debts.createError'), t('common.retry')),
              })
            }
          >
            <Text style={debtFormStyles.submitText}>{t('debts.save')}</Text>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  drawer: { backgroundColor: debtPalette.page, height: '84%' },
  scroll: { flex: 1 },
  footer: {
    borderTopColor: debtPalette.hairline,
    borderTopWidth: 1,
    marginHorizontal: -20,
    marginTop: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
