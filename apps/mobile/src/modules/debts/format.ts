import type { ApiSuccess } from '@vornway/api-client';

export type Debt = ApiSuccess<'debts', 'get'>;

export type Activity = {
  kind: 'loan' | 'payment';
  id: string;
  amount: number;
  date: string;
  note?: string | null;
};

export function formatDebtAmount(
  amount: number,
  currency: string,
  maximumFractionDigits = 2,
) {
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency,
      maximumFractionDigits,
      ...(maximumFractionDigits === 0 ? { minimumFractionDigits: 0 } : {}),
    }).format(amount);
  } catch {
    return `${amount.toLocaleString('es-CO')} ${currency}`;
  }
}

export function debtProgress(debt: Pick<Debt, 'expectedTotal' | 'paidAmount'>) {
  if (debt.expectedTotal <= 0) return 0;
  return Math.min(
    100,
    Math.max(0, (debt.paidAmount / debt.expectedTotal) * 100),
  );
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function dateLabel(date: string | Date) {
  return new Date(date).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}
