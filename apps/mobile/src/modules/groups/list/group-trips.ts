import type { CachedGroup } from '@/lib/groups-list-cache';
import type { MessageKey } from '@/lib/i18n';
import type { HomeTrip } from '@/modules/home/home.types';

export type GroupFilter = 'all' | 'theyOweYou' | 'youOweThem' | 'noDebt';
export type GroupTrip = HomeTrip & { createdAt: string };
type Translate = (
  key: MessageKey,
  values?: Record<string, string | number>,
) => string;

const shortDate = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'short',
});

export function toTrip(group: CachedGroup, t: Translate): GroupTrip {
  const isPersonal = group.type === 'personal';
  const balances = group.participantBalances ?? [];
  const createdAt = group.createdAt ?? new Date(0).toISOString();
  return {
    id: group.id,
    name: group.name,
    imageUrl: group.imageUrl ?? null,
    isPersonal,
    createdAt,
    members: isPersonal ? [] : (group.members ?? []),
    balanceLabel: totalLabel(balances, t),
    balanceItems: balances.slice(0, 2).map((balance) => ({
      person: balance.memberName ?? 'Participante',
      amount: balance.label,
    })),
    balanceOverflowLabel:
      balances.length > 2
        ? t('home.otherBalances', { count: balances.length - 2 })
        : undefined,
    dates: t('home.createdAt', { date: shortDate.format(new Date(createdAt)) }),
    emptyLabel:
      isPersonal || balances.length > 0
        ? undefined
        : group.hasExpenses
          ? t('home.noPendingBalances')
          : t('home.noExpenses'),
  };
}

function totalLabel(
  balances: NonNullable<CachedGroup['participantBalances']>,
  t: Translate,
) {
  const totals = new Map<string, number>();
  for (const balance of balances) {
    const currency = balance.currency ?? '';
    const signedAmount =
      balance.direction === 'theyOweYou'
        ? (balance.amount ?? 0)
        : -(balance.amount ?? 0);
    totals.set(currency, (totals.get(currency) ?? 0) + signedAmount);
  }
  const firstTotal = Array.from(totals.entries()).find(
    ([, amount]) => Math.abs(amount) >= 0.01,
  );
  if (!firstTotal) return undefined;
  const amount = formatMoney(Math.abs(firstTotal[1]), firstTotal[0]);
  return firstTotal[1] > 0
    ? `${t('groups.theyOweYou')} ${amount}`
    : `${t('groups.youOweThem')} ${amount}`;
}

function formatMoney(value: number, currency: string) {
  try {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toLocaleString('es-CO')} ${currency}`;
  }
}

export function filterCachedGroups(
  groups: CachedGroup[],
  search: string,
  filter: GroupFilter,
) {
  const normalizedSearch = search.trim().toLocaleLowerCase('es-CO');
  return groups.filter((group) => {
    if (
      normalizedSearch &&
      !group.name.toLocaleLowerCase('es-CO').includes(normalizedSearch)
    ) {
      return false;
    }
    if (filter === 'all') return true;
    const balances = group.participantBalances ?? [];
    if (filter === 'noDebt') return balances.length === 0;
    return balances.some((balance) => balance.direction === filter);
  });
}

const recencySections: [MessageKey, (age: number) => boolean][] = [
  ['groups.recent', (age) => age <= 30],
  ['groups.lastTwoMonths', (age) => age > 30 && age <= 60],
  ['groups.older', (age) => age > 60],
];

export function buildTripSections(trips: GroupTrip[]) {
  return recencySections
    .map(([title, matches]) => ({
      title,
      trips: trips.filter((trip) => matches(ageInDays(trip.createdAt))),
    }))
    .filter((section) => section.trips.length > 0);
}

function ageInDays(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return Number.POSITIVE_INFINITY;
  return Math.max(0, (Date.now() - date.getTime()) / 86_400_000);
}
