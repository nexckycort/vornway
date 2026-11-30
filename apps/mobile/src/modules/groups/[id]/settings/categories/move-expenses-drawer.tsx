import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { CategoryCard } from './category-card';
import type { EditableCategory } from './category-editor-drawer';

export function MoveExpensesDrawer({
  open,
  targets,
  isMoving,
  onClose,
  onMove,
}: {
  open: boolean;
  targets: EditableCategory[];
  isMoving: boolean;
  onClose: () => void;
  onMove: (targetCategoryId: string | null) => void;
}) {
  const { t } = useI18n();
  const chevron = (
    <HugeiconsIcon icon={ChevronRightIcon} size={16} color={colors.subtle} />
  );

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle style={styles.title}>
            {t('groups.settings.moveExpensesTitle')}
          </DrawerTitle>
          <DrawerDescription>
            {t('groups.settings.moveExpensesDescription')}
          </DrawerDescription>
        </DrawerHeader>
        <ScrollView contentContainerStyle={styles.list}>
          <CategoryCard
            name={t('groups.settings.withoutCategory')}
            subtitle={t('groups.settings.withoutCategoryCopy')}
            trailing={chevron}
            disabled={isMoving}
            onPress={() => onMove(null)}
          />
          {targets.map((category) => (
            <CategoryCard
              key={category.id}
              name={category.name}
              icon={category.icon}
              color={category.color}
              subtitle={t('groups.settings.moveToCategoryCopy')}
              trailing={chevron}
              disabled={isMoving}
              onPress={() => onMove(category.id)}
            />
          ))}
          {targets.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>
                {t('groups.settings.noMovableCategories')}
              </Text>
            </View>
          ) : null}
        </ScrollView>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  title: { color: colors.heading, fontSize: 24, fontWeight: '600' },
  list: { gap: 12, paddingBottom: 16 },
  empty: {
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  emptyText: { color: colors.muted, fontSize: 14 },
});
