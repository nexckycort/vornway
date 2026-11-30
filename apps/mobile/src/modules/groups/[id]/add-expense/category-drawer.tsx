import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import {
  OptionsDrawer,
  RadioRow,
} from '@/modules/expenses/components/options-drawer';
import { CategoryIcon } from './expense-details-section';

type Category = {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
};

export function CategoryDrawer({
  open,
  onOpenChange,
  categories,
  value,
  onChange,
  onCreatePress,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: readonly Category[];
  value: string;
  onChange: (categoryId: string) => void;
  onCreatePress: () => void;
}) {
  const { t } = useI18n();
  const select = (categoryId: string) => {
    onChange(categoryId);
    onOpenChange(false);
  };
  return (
    <OptionsDrawer
      open={open}
      onOpenChange={onOpenChange}
      title={t('groups.expense.categoryTitle')}
      description={t('groups.expense.categoryDescription')}
      action={
        <Pressable
          accessibilityRole="button"
          onPress={onCreatePress}
          style={styles.create}
        >
          <HugeiconsIcon icon={Add01Icon} size={16} color="#F43F5E" />
          <Text style={styles.createText}>
            {t('groups.expense.createNewCategory')}
          </Text>
        </Pressable>
      }
    >
      <RadioRow
        label={t('groups.expense.withoutCategory')}
        selected={!value}
        onPress={() => select('')}
      />
      {categories.map((category) => (
        <RadioRow
          key={category.id}
          label={category.name}
          leading={<CategoryIcon category={category} />}
          selected={value === category.id}
          onPress={() => select(category.id)}
        />
      ))}
    </OptionsDrawer>
  );
}

const styles = StyleSheet.create({
  create: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    height: 40,
    marginTop: 8,
  },
  createText: { color: '#F43F5E', fontSize: 14, fontWeight: '500' },
});
