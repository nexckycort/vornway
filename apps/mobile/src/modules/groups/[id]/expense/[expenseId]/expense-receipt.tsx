import { HandCoinsIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import {
  DetailLine,
  MemberLine,
  ReceiptBody,
  ReceiptChip,
  ReceiptHero,
  ReceiptSection,
  SoftPanel,
  TotalLine,
} from '@/modules/expenses/components/receipt';
import { colors, radii } from '@/theme';
import { advancedTypeLabel } from '../../add-expense/advanced-details-fields';

type Expense = ApiSuccess<'groups', 'getExpense'>;
type Member = ApiSuccess<'groups', 'get'>['members'][number];

export function ExpenseReceipt({
  expense,
  members,
}: {
  expense: Expense;
  members: readonly Member[];
}) {
  const { t, locale } = useI18n();
  const money = (value: number) =>
    formatCurrency(expense.currency, value, locale);
  const getMember = (memberId: string) =>
    members.find((member) => member.id === memberId);
  const displayName = (memberId: string, name: string) =>
    getMember(memberId)?.isCurrentUser
      ? `${name} ${t('groups.detail.you')}`
      : name;
  const payers = expense.paidByMembers?.length
    ? expense.paidByMembers
    : [
        {
          memberId: expense.paidBy.id,
          name: expense.paidBy.name,
          amount: expense.amount,
        },
      ];
  const categoryColor = expense.category?.color ?? '#0F766E';
  const details = expense.advancedDetails;
  const sharedItems = expense.sharedSplit?.items ?? [];
  const date = new Date(expense.date);
  return (
    <>
      <ReceiptHero
        icon={
          expense.isSettlement ? (
            <HugeiconsIcon icon={HandCoinsIcon} size={24} color="#0D9488" />
          ) : (
            <Text style={styles.emoji}>{expense.category?.icon ?? '🧾'}</Text>
          )
        }
        iconBackground="#F0FDFA"
        description={expense.description}
        amount={money(expense.amount)}
        chip={
          !expense.isSettlement && expense.category?.name ? (
            <ReceiptChip
              label={expense.category.name}
              color={categoryColor}
              background={`${categoryColor}22`}
            />
          ) : undefined
        }
        date={
          Number.isNaN(date.getTime())
            ? ''
            : date.toLocaleDateString(locale === 'en' ? 'en-US' : 'es-CO', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
        }
        payer={
          payers.length > 1
            ? t('groups.detail.peoplePaid', { count: payers.length })
            : expense.paidBy.name
        }
      />
      <ReceiptBody>
        <ReceiptSection title={t('groups.expense.paidBy')}>
          {payers.map((payer) => (
            <MemberLine
              key={payer.memberId}
              name={displayName(payer.memberId, payer.name)}
              image={getMember(payer.memberId)?.image}
              amount={money(payer.amount)}
            />
          ))}
        </ReceiptSection>
        {!expense.isSettlement && expense.participants?.length ? (
          <ReceiptSection title={t('groups.expense.splitWith')}>
            {expense.participants.map((participant) => {
              const lineItems = expense.lineItems.filter(
                (item) => item.memberId === participant.memberId,
              );
              return (
                <MemberLine
                  key={participant.memberId}
                  name={displayName(participant.memberId, participant.name)}
                  image={getMember(participant.memberId)?.image}
                  amount={money(participant.share)}
                >
                  {lineItems.length > 0 ? (
                    <View style={styles.lineItems}>
                      {lineItems.map((item, index) => (
                        <View
                          key={`${item.description}-${index}`}
                          style={styles.lineItem}
                        >
                          <Text style={styles.lineItemLabel}>
                            {item.description}
                          </Text>
                          <Text style={styles.lineItemAmount}>
                            {money(item.amount)}
                          </Text>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </MemberLine>
              );
            })}
          </ReceiptSection>
        ) : null}
        {expense.tags?.length ? (
          <ReceiptSection title={t('groups.expense.tags')}>
            <Text style={styles.tags}>
              {expense.tags.map((tag) => `#${tag}`).join(' ')}
            </Text>
          </ReceiptSection>
        ) : null}
        {!expense.isSettlement && sharedItems.length > 0 ? (
          <ReceiptSection title={t('groups.detail.sharedExpenses')}>
            <SoftPanel>
              {sharedItems.map((item, index) => (
                <DetailLine
                  key={`${item.name}-${index}`}
                  label={item.name}
                  value={money(item.amount)}
                />
              ))}
              <TotalLine
                label={t('groups.detail.sharedTotal')}
                value={money(expense.sharedSplit?.amount ?? 0)}
              />
            </SoftPanel>
          </ReceiptSection>
        ) : null}
        {details ? (
          <ReceiptSection title={t('groups.expense.placeDetailsTitle')}>
            <SoftPanel>
              <DetailLine
                label={t('groups.expense.detailLabels.type')}
                value={t(
                  advancedTypeLabel(
                    details.type === 'unknown' ? 'other' : details.type,
                  ),
                )}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.place')}
                value={details.placeName}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.address')}
                value={details.address}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.contact')}
                value={details.contactName}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.phone')}
                value={details.phone}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.email')}
                value={details.email}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.reservation')}
                value={details.bookingCode}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.dateOrTime')}
                value={details.reservationTime}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.link')}
                value={details.websiteUrl}
              />
              <DetailLine
                label={t('groups.expense.detailLabels.notes')}
                value={details.notes}
              />
              {details.mapUrl ? (
                <Button
                  variant="outline"
                  onPress={() => void Linking.openURL(details.mapUrl as string)}
                >
                  <Text style={styles.outlineText}>
                    {t('groups.expense.openLocation')}
                  </Text>
                </Button>
              ) : null}
            </SoftPanel>
          </ReceiptSection>
        ) : null}
        {'attachmentUrl' in expense && expense.attachmentUrl ? (
          <ReceiptSection title={t('groups.expense.image')}>
            <Image
              accessibilityLabel={t('groups.expense.imageAlt')}
              source={{ uri: expense.attachmentUrl }}
              style={styles.attachment}
              contentFit="cover"
            />
          </ReceiptSection>
        ) : null}
      </ReceiptBody>
    </>
  );
}

const styles = StyleSheet.create({
  emoji: { fontSize: 24 },
  lineItems: {
    backgroundColor: colors.background,
    borderRadius: radii['2xl'],
    gap: 8,
    marginLeft: 48,
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  lineItem: { flexDirection: 'row', gap: 12, justifyContent: 'space-between' },
  lineItemLabel: { color: colors.muted, flex: 1, fontSize: 12 },
  lineItemAmount: { color: '#202124', fontSize: 12, fontWeight: '500' },
  tags: { color: colors.text, fontSize: 14 },
  outlineText: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  attachment: { aspectRatio: 4 / 3, borderRadius: radii['3xl'], width: '100%' },
});
