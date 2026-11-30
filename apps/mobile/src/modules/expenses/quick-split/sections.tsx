import { Edit03Icon, SearchIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { formatCurrency, useI18n } from '@/lib/i18n';
import { colors, fonts, radii } from '@/theme';
import { AvatarPicker } from '../components/avatar-picker';
import { Notice } from '../components/page';
import {
  PillInput,
  SharedItemsCard,
  SplitAllRow,
  SplitAmount,
  SplitHeader,
  SplitMemberRow,
  SplitValueInput,
} from '../components/split-rows';
import type { SharedItem, SplitMethod } from './submit';

export function QuickSplitDetails({
  description,
  onDescriptionChange,
  category,
  onCategoryChange,
  children,
}: PropsWithChildren<{
  description: string;
  onDescriptionChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
}>) {
  const { t } = useI18n();
  return (
    <View style={styles.card}>
      <View style={styles.block}>
        <View style={styles.softField}>
          <HugeiconsIcon icon={Edit03Icon} size={16} color="#626262" />
          <TextInput
            value={description}
            onChangeText={onDescriptionChange}
            placeholder={t('quickSplit.descriptionPlaceholder')}
            placeholderTextColor={colors.subtle}
            maxLength={200}
            style={styles.softInput}
          />
        </View>
      </View>
      {children}
      <View style={[styles.block, styles.divided]}>
        <PillInput
          value={category}
          onChangeText={onCategoryChange}
          placeholder={t('groups.expense.category')}
          maxLength={80}
          style={styles.softPill}
        />
      </View>
    </View>
  );
}

export function GroupNameField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={[styles.block, styles.divided]}>
      <Text style={styles.fieldLabel}>{t('quickSplit.groupNameLabel')}</Text>
      <PillInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t('quickSplit.groupNamePlaceholder')}
        style={styles.softPill}
      />
    </View>
  );
}

export function FriendSearchField({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={[styles.block, styles.divided, styles.searchRow]}>
      <View style={styles.searchIcon}>
        <HugeiconsIcon icon={SearchIcon} size={16} color="#FF7A00" />
      </View>
      <View style={styles.searchCopy}>
        <Text style={styles.fieldLabel}>{t('quickSplit.friendsLabel')}</Text>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={t('quickSplit.friendsPlaceholder')}
          placeholderTextColor={colors.subtle}
          autoCapitalize="none"
          style={styles.searchInput}
        />
      </View>
    </View>
  );
}

export function FriendResults({
  query,
  results,
  currentUserId,
  onAdd,
}: {
  query: string;
  results: readonly {
    id: string;
    name: string;
    username: string | null;
    email?: string | null;
  }[];
  currentUserId: string | null | undefined;
  onAdd: (friend: { name: string; userId?: string }) => void;
}) {
  const { t } = useI18n();
  const name = query.trim();
  if (!name) return null;
  return (
    <View style={styles.results}>
      {results.map((user) => (
        <Pressable
          key={user.id}
          accessibilityRole="button"
          disabled={user.id === currentUserId}
          onPress={() => onAdd({ name: user.name, userId: user.id })}
          style={[styles.result, user.id === currentUserId && styles.disabled]}
        >
          <Text numberOfLines={1} style={styles.resultName}>
            {user.name}
            {user.id === currentUserId ? ` · ${t('quickSplit.you')}` : ''}
          </Text>
          <Text numberOfLines={1} style={styles.resultMeta}>
            {user.username ? `@${user.username}` : (user.email ?? '')}
          </Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => onAdd({ name })}
        style={styles.result}
      >
        <Text numberOfLines={1} style={styles.resultName}>
          {t('quickSplit.addManualFriend', { name })}
        </Text>
      </Pressable>
    </View>
  );
}

export function QuickSplitParticipants({
  friendNames,
  onRemoveFriend,
  people,
  payerIndex,
  onPayerChange,
  splitMethod,
  onMethodPress,
  currency,
  amount,
  shareValues,
  onShareValueChange,
  sharedItems,
  onSharedItemsChange,
  editingIn,
}: {
  friendNames: readonly string[];
  onRemoveFriend?: (name: string) => void;
  people: readonly { name: string; isCurrentUser: boolean }[];
  payerIndex: string;
  onPayerChange: (index: string) => void;
  splitMethod: SplitMethod;
  onMethodPress: () => void;
  currency: string;
  amount: string;
  shareValues: Record<string, string>;
  onShareValueChange: (index: string, value: string) => void;
  sharedItems: SharedItem[];
  onSharedItemsChange: (update: (items: SharedItem[]) => SharedItem[]) => void;
  editingIn?: string;
}) {
  const { t, locale } = useI18n();
  const money = (value: number) => formatCurrency(currency, value, locale);
  const total = toNumber(amount);
  const count = people.length;
  const equalShare = count > 0 ? total / count : 0;
  const values = people.map((_, index) => toNumber(shareValues[String(index)]));
  const splitSum = values.reduce((sum, value) => sum + value, 0);
  const splitIsValid =
    splitMethod === 'equal' ||
    Math.abs(splitSum - (splitMethod === 'percentage' ? 100 : total)) <= 0.01;
  return (
    <View style={[styles.card, styles.participants]}>
      {friendNames.length === 0 ? (
        <Text style={styles.empty}>{t('quickSplit.friendsEmpty')}</Text>
      ) : (
        <View style={styles.chips}>
          {friendNames.map((name) => (
            <Pressable
              key={name}
              accessibilityRole="button"
              disabled={!onRemoveFriend}
              onPress={() => onRemoveFriend?.(name)}
              style={[styles.chip, !onRemoveFriend && styles.chipLocked]}
            >
              <Text
                style={[
                  styles.chipText,
                  !onRemoveFriend && styles.chipTextLocked,
                ]}
              >
                {name}
              </Text>
              {onRemoveFriend ? <Text style={styles.chipRemove}>×</Text> : null}
            </Pressable>
          ))}
        </View>
      )}
      {count > 1 ? (
        <>
          <AvatarPicker
            title={t('quickSplit.payerLabel')}
            hint={t('quickSplit.selectedOne')}
            people={people.map((person, index) => ({
              id: String(index),
              name: person.name,
              label: person.isCurrentUser ? t('quickSplit.you') : person.name,
            }))}
            selectedIds={[payerIndex]}
            onPress={onPayerChange}
          />
          <View style={styles.split}>
            <SplitHeader
              title={t('quickSplit.splitLabel')}
              method={splitMethod}
              onMethodPress={onMethodPress}
            />
            {splitMethod !== 'equal' ? (
              <SharedItemsCard
                items={sharedItems.map((item, index) => ({
                  ...item,
                  key: String(index),
                }))}
                onAdd={() =>
                  onSharedItemsChange((current) => [
                    ...current,
                    { name: '', amount: '' },
                  ])
                }
                onChange={(index, patch) =>
                  onSharedItemsChange((current) =>
                    current.map((entry, itemIndex) =>
                      itemIndex === index ? { ...entry, ...patch } : entry,
                    ),
                  )
                }
                onRemove={(index) =>
                  onSharedItemsChange((current) =>
                    current.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
              />
            ) : null}
            <SplitAllRow
              label={t('quickSplit.splitAll')}
              allSelected={false}
              total={
                splitMethod === 'equal'
                  ? money(equalShare)
                  : splitMethod === 'percentage'
                    ? `${splitSum.toFixed(2)}%`
                    : money(splitSum)
              }
            />
            {people.map((person, index) => (
              <SplitMemberRow
                key={`${person.name}-${String(index)}`}
                name={person.name}
                suffix={
                  person.isCurrentUser ? `(${t('quickSplit.you')})` : undefined
                }
                detail={
                  splitMethod === 'equal'
                    ? undefined
                    : money(
                        splitMethod === 'percentage'
                          ? (total * (values[index] ?? 0)) / 100
                          : (values[index] ?? 0),
                      )
                }
                selected
                trailing={
                  splitMethod === 'equal' ? (
                    <SplitAmount value={money(equalShare)} />
                  ) : (
                    <SplitValueInput
                      value={shareValues[String(index)] ?? ''}
                      onChangeText={(value) =>
                        onShareValueChange(String(index), value)
                      }
                      unit={splitMethod === 'percentage' ? '%' : currency}
                      placeholder={splitMethod === 'percentage' ? '0' : '0.00'}
                    />
                  )
                }
              />
            ))}
          </View>
        </>
      ) : null}
      {!splitIsValid && count > 1 ? (
        <Notice tone="warning">
          {splitMethod === 'percentage'
            ? t('quickSplit.invalidPercentage')
            : t('quickSplit.invalidExact')}
        </Notice>
      ) : null}
      <Text style={styles.hint}>
        {count <= 1
          ? t('quickSplit.splitMinHint')
          : splitMethod === 'percentage'
            ? t('quickSplit.splitPercentageHint', {
                count,
                percent: splitSum.toFixed(2),
                amount: money(total),
              })
            : t('quickSplit.splitAmountHint', {
                count,
                assigned: money(splitMethod === 'equal' ? total : splitSum),
                total: money(total),
              })}
      </Text>
      {editingIn ? (
        <Text style={styles.hint}>
          {t('quickSplit.editingIn', { name: editingIn })}
        </Text>
      ) : null}
    </View>
  );
}

const toNumber = (value: string | undefined) =>
  Number((value ?? '').replace(',', '.')) || 0;

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: '#EBEBEB',
    borderRadius: 24,
    borderWidth: 1,
    overflow: 'hidden',
  },
  block: { gap: 8, padding: 16 },
  divided: { borderTopColor: '#F1F5F9', borderTopWidth: 1 },
  softField: {
    alignItems: 'center',
    backgroundColor: colors.background,
    borderColor: '#EBEBEB',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 44,
    paddingHorizontal: 16,
  },
  softInput: {
    color: '#1E1E1E',
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 16,
    padding: 0,
  },
  softPill: { backgroundColor: colors.background, borderColor: '#EBEBEB' },
  fieldLabel: { color: '#626262', fontSize: 12, lineHeight: 16 },
  searchRow: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  searchIcon: {
    alignItems: 'center',
    backgroundColor: '#FFF8ED',
    borderRadius: radii.full,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  searchCopy: { flex: 1, minWidth: 0 },
  searchInput: {
    color: '#1E1E1E',
    fontFamily: fonts.semibold,
    fontSize: 14,
    marginTop: 2,
    padding: 0,
  },
  results: { gap: 8, paddingHorizontal: 8 },
  result: {
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultName: { color: '#111827', fontSize: 14, fontWeight: '600' },
  resultMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  disabled: { opacity: 0.5 },
  participants: { gap: 20, paddingHorizontal: 16, paddingVertical: 20 },
  empty: {
    borderColor: colors.border,
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 1,
    color: colors.muted,
    fontSize: 14,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    alignItems: 'center',
    backgroundColor: '#FFF5F6',
    borderColor: '#FECDD3',
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipLocked: { backgroundColor: colors.surface, borderColor: '#EBEBEB' },
  chipText: { color: '#9F1239', fontSize: 14, fontWeight: '500' },
  chipTextLocked: { color: '#475569' },
  chipRemove: { color: '#9F1239', fontSize: 12, fontWeight: '600' },
  split: { gap: 16 },
  hint: { color: '#6B7280', fontSize: 12 },
});
