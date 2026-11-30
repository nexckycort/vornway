import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { ApiSuccess } from '@vornway/api-client';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { MemberIdentity, type ReportMember } from './member-identity';
import { ReportCard } from './report-card';

type Totals = ApiSuccess<'groups', 'reportTotals'>;
export type ReportCategory = Totals['categoriesByCurrency'][string][number];
export type ShareMember = ReportMember & { memberId: string; share: number };

export function TotalsTab({
  totals,
  currency,
  shareMembers,
  onOpenMember,
  onOpenCategory,
}: {
  totals: Totals;
  currency: string;
  shareMembers: ShareMember[];
  onOpenMember: (memberId: string) => void;
  onOpenCategory: (category: ReportCategory) => void;
}) {
  const { t, locale } = useI18n();
  const money = (amount: number) => formatCurrency(currency, amount, locale);
  const categories = totals.categoriesByCurrency[currency] ?? [];
  const tags = totals.tagsByCurrency?.[currency] ?? [];
  const categoryTotal = categories.reduce(
    (total, category) => total + Math.max(0, category.amount),
    0,
  );
  return (
    <>
      <View style={styles.stats}>
        <ReportCard style={styles.stat}>
          <Text style={styles.statLabel}>{t('groups.reports.totalGroup')}</Text>
          <Text style={styles.statValue}>
            {money(totals.totalsByCurrency[currency] ?? 0)}
          </Text>
          <Text style={styles.statHint}>
            {t('groups.reports.expensesCount', {
              count: totals.expenseCountByCurrency?.[currency] ?? 0,
            })}
          </Text>
        </ReportCard>
        <View style={[styles.stat, styles.darkStat]}>
          <Text style={[styles.statLabel, styles.darkLabel]}>
            {t('groups.reports.yourShare')}
          </Text>
          <Text style={[styles.statValue, styles.darkValue]}>
            {money(totals.currentUserSpentByCurrency?.[currency] ?? 0)}
          </Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        {t('groups.reports.categoriesTitle')}
      </Text>
      <ReportCard style={styles.gap}>
        {categories.length === 0 ? (
          <Text style={styles.muted}>
            {t('groups.reports.noExpensesPeriod')}
          </Text>
        ) : null}
        {categories.map((category) => {
          const percentage =
            categoryTotal > 0
              ? (Math.max(0, category.amount) / categoryTotal) * 100
              : 0;
          const fill = category.fill ?? colors.primary;
          return (
            <Pressable
              key={category.key}
              accessibilityRole="button"
              onPress={() => onOpenCategory(category)}
              style={({ pressed }) => [
                styles.category,
                pressed && styles.pressed,
              ]}
            >
              <View style={styles.categoryRow}>
                <View
                  style={[styles.dotWrap, { backgroundColor: `${fill}1f` }]}
                >
                  <View style={[styles.dot, { backgroundColor: fill }]} />
                </View>
                <Text numberOfLines={1} style={styles.categoryName}>
                  {category.name}
                </Text>
                <Text style={styles.categoryAmount}>
                  {money(category.amount)}
                </Text>
                <HugeiconsIcon
                  icon={ChevronRightIcon}
                  size={16}
                  color={colors.subtle}
                />
              </View>
              <View style={styles.track}>
                <View
                  style={[
                    styles.bar,
                    { backgroundColor: fill, width: `${percentage}%` },
                  ]}
                />
              </View>
            </Pressable>
          );
        })}
        {tags.length > 0 ? (
          <View style={styles.tags}>
            <Text style={styles.cardTitle}>{t('groups.reports.tags')}</Text>
            <View style={styles.tagList}>
              {tags.map((tag) => (
                <View key={tag.key} style={styles.tag}>
                  <View
                    style={[
                      styles.dot,
                      { backgroundColor: tag.fill ?? colors.subtle },
                    ]}
                  />
                  <Text style={styles.tagText}>#{tag.name}</Text>
                  <Text style={styles.tagAmount}>{money(tag.amount)}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
      </ReportCard>

      <ReportCard style={styles.participants}>
        <View style={styles.participantsHeader}>
          <View>
            <Text style={styles.cardTitle}>
              {t('groups.reports.participants')}
            </Text>
            <Text style={styles.cardCopy}>
              {t('groups.reports.shareInCurrency', { currency })}
            </Text>
          </View>
          <Text style={styles.count}>
            {t('groups.reports.peopleCount', { count: shareMembers.length })}
          </Text>
        </View>
        {shareMembers.map((member) => (
          <Pressable
            key={member.memberId}
            accessibilityRole="button"
            onPress={() => onOpenMember(member.memberId)}
            style={({ pressed }) => [
              styles.shareRow,
              pressed && styles.pressed,
            ]}
          >
            <MemberIdentity member={member} avatarSize={40} />
            <Text style={styles.shareAmount}>{money(member.share)}</Text>
            <HugeiconsIcon
              icon={ChevronRightIcon}
              size={16}
              color={colors.subtle}
            />
          </Pressable>
        ))}
      </ReportCard>
    </>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 12, marginTop: 16 },
  stat: { borderRadius: 24, flex: 1, minWidth: 0, padding: 16 },
  darkStat: { backgroundColor: colors.dark },
  statLabel: { color: colors.muted, fontSize: 12, fontWeight: '500' },
  darkLabel: { color: 'rgba(255, 255, 255, 0.7)' },
  statValue: {
    color: colors.heading,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 26,
    marginTop: 4,
  },
  darkValue: { color: colors.primaryForeground },
  statHint: { color: colors.subtle, fontSize: 12, marginTop: 2 },
  sectionTitle: {
    color: colors.heading,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 16,
  },
  gap: { gap: 14 },
  muted: { color: colors.muted, fontSize: 14 },
  category: { gap: 8 },
  pressed: { opacity: 0.7 },
  categoryRow: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  dotWrap: {
    alignItems: 'center',
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  dot: { borderRadius: 5, height: 10, width: 10 },
  categoryName: {
    color: colors.text,
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    minWidth: 0,
  },
  categoryAmount: { color: colors.muted, fontSize: 13 },
  track: {
    backgroundColor: '#F1F5F9',
    borderRadius: 999,
    height: 8,
    overflow: 'hidden',
  },
  bar: { borderRadius: 999, height: 8, minWidth: 2 },
  tags: {
    borderTopColor: '#EEF2F7',
    borderTopWidth: 1,
    gap: 12,
    paddingTop: 16,
  },
  tagList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  tagText: { color: colors.text, fontSize: 12, fontWeight: '500' },
  tagAmount: { color: colors.muted, fontSize: 12 },
  participants: { gap: 12, marginTop: 16 },
  participantsHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  cardTitle: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  cardCopy: { color: colors.muted, fontSize: 12, marginTop: 4 },
  count: { color: colors.subtle, fontSize: 12 },
  shareRow: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii['2xl'],
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  shareAmount: { color: colors.heading, fontSize: 14, fontWeight: '600' },
});
