import type { AppLocale } from '@/lib/i18n';

const shortDateFormatters = {
  es: new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }),
  en: new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' }),
};

const timelineDateFormatters = {
  es: new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }),
  en: new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }),
};

export function formatShortDate(value: string, locale: AppLocale) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return shortDateFormatters[locale].format(date);
}

export function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

type DayLabels = { today: string; yesterday: string };

export function groupByDay<T extends { date?: string }>(
  items: T[],
  locale: AppLocale,
  labels: DayLabels,
) {
  return items.reduce<{ label: string; items: T[] }[]>((groups, item) => {
    const label = dayLabel(item.date ?? '', locale, labels);
    const last = groups.at(-1);
    if (last?.label === label) {
      last.items.push(item);
      return groups;
    }
    groups.push({ label, items: [item] });
    return groups;
  }, []);
}

function dayLabel(value: string, locale: AppLocale, labels: DayLabels) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const day = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  ).getTime();
  const diffDays = Math.round((today - day) / 86_400_000);
  if (diffDays === 0) return labels.today;
  if (diffDays === 1) return labels.yesterday;
  return timelineDateFormatters[locale].format(date);
}

export function getExpenseEmoji(expense: {
  description: string;
  isSettlement?: boolean;
  expenseType?: string;
  category?: { name: string } | null;
}) {
  if (expense.isSettlement) return '🤝';
  if (expense.expenseType === 'composite') return '🧾';
  const text =
    `${expense.description} ${expense.category?.name ?? ''}`.toLowerCase();
  if (/(hotel|hostal|airbnb|estadia|estadía|lodg|aloj)/.test(text)) return '🏨';
  if (
    /(comida|cena|almuerzo|desayuno|rest|restaurant|caf[eé]|bar|snack)/.test(
      text,
    )
  ) {
    return '🍽️';
  }
  if (
    /(bus|vuelo|flight|taxi|uber|transporte|metro|tren|ticket|tickets)/.test(
      text,
    )
  ) {
    return '🎫';
  }
  return '💸';
}
