import { useState } from 'react';
import { View } from 'react-native';
import { Button } from '@/components/ui/button';
import { DrawerFooter } from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { type Activity, type Debt, today } from '../format';
import { Field } from './debt-page';
import { debtFormStyles } from './styles';

export function MovementForm({
  kind,
  initial,
  submitLabel,
  pending,
  onSubmit,
}: {
  kind: Activity['kind'];
  initial?: Activity;
  submitLabel: string;
  pending: boolean;
  onSubmit: (input: { amount: string; date: string; note: string }) => void;
}) {
  const { t } = useI18n();
  const [amount, setAmount] = useState(initial ? String(initial.amount) : '');
  const [date, setDate] = useState(() => initial?.date.slice(0, 10) ?? today());
  const [note, setNote] = useState(initial?.note ?? '');
  return (
    <View>
      <View style={debtFormStyles.fields}>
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
            value={date}
            onChangeText={setDate}
            placeholder={t('debts.datePlaceholder')}
            style={debtFormStyles.input}
          />
        </Field>
        {kind === 'payment' ? (
          <Field label={t('debts.paymentNotePlaceholder')}>
            <Input
              value={note}
              onChangeText={setNote}
              multiline
              placeholder={t('debts.descriptionPlaceholder')}
              style={[debtFormStyles.input, debtFormStyles.textarea]}
            />
          </Field>
        ) : null}
      </View>
      <DrawerFooter>
        <Button
          style={debtFormStyles.submit}
          disabled={pending}
          onPress={() => onSubmit({ amount, date, note })}
        >
          <Text style={debtFormStyles.submitText}>{submitLabel}</Text>
        </Button>
      </DrawerFooter>
    </View>
  );
}

export function DebtForm({
  debt,
  pending,
  onSubmit,
}: {
  debt: Debt;
  pending: boolean;
  onSubmit: (input: {
    name: string;
    description: string;
    dueDate: string;
  }) => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(debt.name);
  const [description, setDescription] = useState(debt.description ?? '');
  const [dueDate, setDueDate] = useState(
    () => debt.dueDate?.toISOString().slice(0, 10) ?? '',
  );
  return (
    <View>
      <View style={debtFormStyles.fields}>
        <Field label={t('debts.namePlaceholder')}>
          <Input
            value={name}
            onChangeText={setName}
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
            value={description}
            onChangeText={setDescription}
            multiline
            style={[debtFormStyles.input, debtFormStyles.textarea]}
          />
        </Field>
      </View>
      <DrawerFooter>
        <Button
          style={debtFormStyles.submit}
          disabled={pending}
          onPress={() => onSubmit({ name, description, dueDate })}
        >
          <Text style={debtFormStyles.submitText}>
            {t('common.saveChanges')}
          </Text>
        </Button>
      </DrawerFooter>
    </View>
  );
}
