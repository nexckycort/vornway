import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import type { SplitMethod } from '../../../components/split-method';
import {
  SharedItemsCard,
  SplitValueInput,
} from '../../../components/split-rows';

type Item = { name: string; amount: string };

export function EditDrawer({
  open,
  onOpenChange,
  participants,
  currency,
  description,
  onDescriptionChange,
  amount,
  onAmountChange,
  category,
  onCategoryChange,
  method,
  onMethodChange,
  shares,
  onShareChange,
  items,
  onItemsChange,
  pending,
  onSave,
  onEditFull,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  participants: readonly { id: string; name: string }[];
  currency: string;
  description: string;
  onDescriptionChange: (value: string) => void;
  amount: string;
  onAmountChange: (value: string) => void;
  category: string;
  onCategoryChange: (value: string) => void;
  method: SplitMethod;
  onMethodChange: (method: SplitMethod) => void;
  shares: Record<string, string>;
  onShareChange: (id: string, value: string) => void;
  items: Item[];
  onItemsChange: (update: (items: Item[]) => Item[]) => void;
  pending: boolean;
  onSave: () => void;
  onEditFull: () => void;
}) {
  const { t } = useI18n();
  const methods = [
    ['equal', t('groups.expense.splitEqual')],
    ['percentage', t('groups.expense.splitPercentage')],
    ['exact', t('groups.expense.splitExact')],
  ] as const;
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent style={styles.content}>
        <DrawerHeader>
          <DrawerTitle>{t('quickSplit.editExpense')}</DrawerTitle>
        </DrawerHeader>
        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.label}>
            {t('groups.expense.descriptionLabel')}
          </Text>
          <Input value={description} onChangeText={onDescriptionChange} />
          <Text style={styles.label}>{t('groups.expense.amount')}</Text>
          <Input
            value={amount}
            onChangeText={onAmountChange}
            keyboardType="decimal-pad"
          />
          <Text style={styles.label}>{t('groups.expense.category')}</Text>
          <Input value={category} onChangeText={onCategoryChange} />
          <Text style={styles.label}>
            {t('groups.expense.splitMethodTitle')}
          </Text>
          <View style={styles.chips}>
            {methods.map(([value, label]) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected: method === value }}
                onPress={() => onMethodChange(value)}
                style={[styles.chip, method === value && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    method === value && styles.chipTextActive,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
          {method === 'equal'
            ? null
            : participants.map((participant) => (
                <View key={participant.id} style={styles.shareRow}>
                  <Text numberOfLines={1} style={styles.shareName}>
                    {participant.name}
                  </Text>
                  <SplitValueInput
                    value={shares[participant.id] ?? ''}
                    onChangeText={(value) =>
                      onShareChange(participant.id, value)
                    }
                    unit={method === 'percentage' ? '%' : currency}
                    placeholder={method === 'percentage' ? '0' : '0.00'}
                  />
                </View>
              ))}
          <SharedItemsCard
            items={items.map((item, index) => ({
              ...item,
              key: String(index),
            }))}
            onAdd={() =>
              onItemsChange((current) => [...current, { name: '', amount: '' }])
            }
            onChange={(index, patch) =>
              onItemsChange((current) =>
                current.map((entry, itemIndex) =>
                  itemIndex === index ? { ...entry, ...patch } : entry,
                ),
              )
            }
            onRemove={(index) =>
              onItemsChange((current) =>
                current.filter((_, itemIndex) => itemIndex !== index),
              )
            }
          />
        </ScrollView>
        <DrawerFooter>
          <Button disabled={pending} onPress={onSave}>
            <Text style={styles.primaryText}>
              {pending ? t('quickSplit.savePending') : t('quickSplit.save')}
            </Text>
          </Button>
          <Button variant="ghost" onPress={onEditFull}>
            <Text style={styles.linkText}>{t('quickSplit.editFullSplit')}</Text>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  content: { maxHeight: '90%' },
  body: { gap: 10, paddingBottom: 8 },
  label: { color: '#111827', fontSize: 14, fontWeight: '500' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: '#FFF1F2', borderColor: '#F43F5E' },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#F43F5E' },
  shareRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  shareName: { color: '#111827', flex: 1, fontSize: 14 },
  primaryText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
  linkText: { color: '#F43F5E', fontSize: 14, fontWeight: '600' },
});
