import type { ApiSuccess } from '@vornway/api-client';
import type {
  AdvancedDetailsForm,
  SharedExpenseItem,
  SplitMethod,
} from './expense-payload';

type GroupExpense = ApiSuccess<'groups', 'getExpense'>;

export const toFormValues = (expense: GroupExpense) => {
  const participantIds = expense.participants.map(
    (participant) => participant.memberId,
  );
  const payerMembers = expense.paidByMembers;
  const method: SplitMethod =
    expense.sharedSplit?.splitMethod ??
    (expense.splitMethod === 'unknown' ? 'equal' : expense.splitMethod);
  const splitValues = expense.sharedSplit?.splitValues ?? {};
  const sharedShareFallback =
    expense.sharedSplit?.amount && participantIds.length > 0
      ? expense.sharedSplit.amount / participantIds.length
      : 0;
  const details = expense.advancedDetails;
  return {
    description: expense.description,
    amount: String(expense.amount),
    currency: expense.currency,
    categoryId: expense.category?.id ?? '',
    tags: expense.tags.join(' '),
    selectedIds: participantIds,
    paidByIds: payerMembers.length
      ? payerMembers.map((payer) => payer.memberId)
      : expense.paidBy?.id
        ? [expense.paidBy.id]
        : [],
    payerValues: Object.fromEntries(
      payerMembers.map((payer) => [payer.memberId, String(payer.amount)]),
    ),
    splitMethod: method,
    shareValues: Object.fromEntries(
      participantIds.map((memberId) => [
        memberId,
        String(
          method === 'percentage'
            ? (splitValues[memberId] ?? 0)
            : method === 'exact'
              ? (splitValues[memberId] ??
                (expense.participants.find((item) => item.memberId === memberId)
                  ?.share ?? 0) - sharedShareFallback)
              : '',
        ),
      ]),
    ),
    lineItemDescriptions: Object.fromEntries(
      expense.lineItems.map((item) => [item.memberId, item.description]),
    ),
    sharedExpenseItems: (expense.sharedSplit?.items ?? []).map(
      (item, index): SharedExpenseItem => ({
        id: `existing-${index}`,
        name: item.name,
        amount: String(item.amount),
      }),
    ),
    advanced: details
      ? ({
          type: details.type === 'unknown' ? 'other' : details.type,
          placeName: details.placeName ?? '',
          address: details.address ?? '',
          mapUrl: details.mapUrl ?? '',
          contactName: details.contactName ?? '',
          phone: details.phone ?? '',
          email: details.email ?? '',
          bookingCode: details.bookingCode ?? '',
          reservationTime: details.reservationTime ?? '',
          websiteUrl: details.websiteUrl ?? '',
          notes: details.notes ?? '',
        } satisfies AdvancedDetailsForm)
      : null,
  };
};
