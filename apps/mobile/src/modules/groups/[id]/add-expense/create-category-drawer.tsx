import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

const ICONS = ['🍽️', '🚗', '🏨', '🎟️', '🛍️', '💸'];
const COLORS = ['#14B8A6', '#F43F5E', '#F59E0B', '#3B82F6', '#8B5CF6'];

type Props = {
  groupId: string | undefined;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (categoryId: string) => void;
};

export function CreateCategoryDrawer({
  groupId,
  open,
  onOpenChange,
  onCreated,
}: Props) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🍽️');
  const [color, setColor] = useState('#14B8A6');
  const mutation = useMutation({
    mutationFn: () => {
      if (!groupId || !name.trim()) throw new Error('category_name_required');
      return api.groups.createCategory.request({
        params: { id: groupId },
        payload: { name: name.trim(), icon, color },
      });
    },
    onSuccess: async (created) => {
      onCreated(created.id);
      setName('');
      onOpenChange(false);
      await queryClient.invalidateQueries({ queryKey: api.groups.key() });
    },
  });
  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{t('groups.expense.createCategoryTitle')}</DrawerTitle>
          <DrawerDescription>
            {t('groups.expense.createCategoryDescription')}
          </DrawerDescription>
        </DrawerHeader>
        <View style={styles.body}>
          <View style={styles.preview}>
            <View
              style={[styles.previewIcon, { backgroundColor: `${color}18` }]}
            >
              <Text style={styles.previewEmoji}>{icon}</Text>
            </View>
          </View>
          <Text style={styles.label}>
            {t('groups.expense.categoryNameLabel')}
          </Text>
          <Input
            value={name}
            onChangeText={setName}
            placeholder={t('groups.expense.categoryPlaceholder')}
          />
          <Text style={styles.label}>{t('groups.expense.selectIcon')}</Text>
          <View style={styles.optionRow}>
            {ICONS.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityState={{ selected: icon === item }}
                onPress={() => setIcon(item)}
                style={[styles.option, icon === item && styles.optionActive]}
              >
                <Text style={styles.optionEmoji}>{item}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.label}>{t('groups.expense.selectColor')}</Text>
          <View style={styles.optionRow}>
            {COLORS.map((item) => (
              <Pressable
                key={item}
                accessibilityRole="radio"
                accessibilityLabel={t('groups.expense.colorAria', {
                  color: item,
                })}
                accessibilityState={{ selected: color === item }}
                onPress={() => setColor(item)}
                style={[
                  styles.swatchRing,
                  color === item && { borderColor: item },
                ]}
              >
                <View style={[styles.swatch, { backgroundColor: item }]} />
              </Pressable>
            ))}
          </View>
        </View>
        <DrawerFooter>
          <Button
            disabled={mutation.isPending || !name.trim()}
            onPress={() =>
              mutation.mutate(undefined, {
                onError: () =>
                  Alert.alert(
                    t('groups.expense.createCategoryError'),
                    t('groups.expense.tryAgain'),
                  ),
              })
            }
          >
            <Text style={styles.buttonText}>
              {mutation.isPending
                ? t('groups.expense.creatingCategory')
                : t('groups.expense.createCategoryAction')}
            </Text>
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const styles = StyleSheet.create({
  body: { gap: 12 },
  preview: { alignItems: 'center', marginBottom: 4 },
  previewIcon: {
    alignItems: 'center',
    borderRadius: radii.full,
    height: 64,
    justifyContent: 'center',
    width: 64,
  },
  previewEmoji: { fontSize: 28 },
  label: { color: '#111827', fontSize: 14, fontWeight: '500' },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  optionActive: { backgroundColor: '#FFF1F2', borderColor: '#F43F5E' },
  optionEmoji: { fontSize: 20 },
  swatchRing: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radii.full,
    borderWidth: 2,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  swatch: { borderRadius: radii.full, height: 28, width: 28 },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
