import {
  Add01Icon,
  ArrowDataTransferHorizontalIcon,
  Delete02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { type ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import {
  CategoryIcon,
  categoryIconOptions,
  isDefaultCategoryIcon,
} from '../../components/category-icon';

export const categoryColors = [
  '#FF7FA3',
  '#5BD9CC',
  '#D978F4',
  '#FFA0A0',
  '#FFD741',
  '#62D9AA',
  '#9DAEF9',
  '#FFC06D',
] as const;

export type EditableCategory = {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
  expenseCount: number;
};

export type CategoryDraft = { name: string; icon: string; color: string };

const CUSTOM = 'custom';

export function CategoryEditorDrawer({
  category,
  isSaving,
  isDeleting,
  onClose,
  onSave,
  onDelete,
  onMoveExpenses,
}: {
  category: EditableCategory | null;
  isSaving: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onSave: (draft: CategoryDraft) => void;
  onDelete: (category: EditableCategory) => void;
  onMoveExpenses: (category: EditableCategory) => void;
}) {
  const { t } = useI18n();
  const initialIcon = category?.icon ?? '';
  const [name, setName] = useState(category?.name ?? '');
  const [iconChoice, setIconChoice] = useState(
    initialIcon && !isDefaultCategoryIcon(initialIcon) ? CUSTOM : initialIcon,
  );
  const [customIcon, setCustomIcon] = useState(
    initialIcon && !isDefaultCategoryIcon(initialIcon) ? initialIcon : '',
  );
  const [color, setColor] = useState<string>(
    category?.color ?? categoryColors[0],
  );
  const icon = iconChoice === CUSTOM ? customIcon.trim() : iconChoice;
  const trimmedName = name.trim();
  const expenseCount = category?.expenseCount ?? 0;

  return (
    <Drawer
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DrawerContent>
        <ScrollView
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
        >
          <DrawerHeader>
            <DrawerTitle>
              {t(
                category
                  ? 'groups.settings.editCategory'
                  : 'groups.settings.createCategory',
              )}
            </DrawerTitle>
            <DrawerDescription>
              {t('groups.settings.editorCopy')}
            </DrawerDescription>
          </DrawerHeader>
          <View style={styles.field}>
            <Text style={styles.label}>
              {t('groups.settings.categoryName')}
            </Text>
            <Input
              value={name}
              onChangeText={setName}
              placeholder={t('groups.settings.categoryPlaceholder')}
              style={styles.input}
            />
          </View>
          <View>
            <Text style={[styles.label, styles.pickerLabel]}>
              {t('groups.settings.pickIcon')}
            </Text>
            <View style={styles.iconGrid}>
              {categoryIconOptions.map((option) => (
                <IconChoice
                  key={option.id}
                  active={iconChoice === option.id}
                  label={t(`groups.settings.categoryIcons.${option.id}`)}
                  onPress={() => setIconChoice(option.id)}
                >
                  <CategoryIcon
                    icon={option.id}
                    size={16}
                    color={
                      iconChoice === option.id ? colors.heading : colors.muted
                    }
                  />
                </IconChoice>
              ))}
              <IconChoice
                active={iconChoice === CUSTOM}
                label={t('groups.settings.pickKeyboardIcon')}
                onPress={() => setIconChoice(CUSTOM)}
              >
                <HugeiconsIcon
                  icon={Add01Icon}
                  size={16}
                  color={iconChoice === CUSTOM ? colors.heading : colors.muted}
                />
              </IconChoice>
            </View>
            {iconChoice === CUSTOM ? (
              <View style={styles.emojiField}>
                <Text style={styles.emojiLabel}>
                  {t('groups.settings.emoji')}
                </Text>
                <Input
                  value={customIcon}
                  onChangeText={setCustomIcon}
                  placeholder={t('groups.settings.emojiPlaceholder')}
                  maxLength={4}
                  accessibilityLabel={t('groups.settings.customEmoji')}
                  style={styles.emojiInput}
                />
              </View>
            ) : null}
          </View>
          <View>
            <Text style={[styles.label, styles.pickerLabel]}>
              {t('groups.settings.pickColor')}
            </Text>
            <View style={styles.colors}>
              {categoryColors.map((value) => (
                <Pressable
                  key={value}
                  accessibilityLabel={value}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: color === value }}
                  onPress={() => setColor(value)}
                  style={[
                    styles.colorRing,
                    color === value ? styles.colorRingActive : null,
                  ]}
                >
                  <View style={[styles.colorDot, { backgroundColor: value }]} />
                </Pressable>
              ))}
            </View>
          </View>
          <View style={styles.preview}>
            <View
              style={[styles.previewIcon, { backgroundColor: `${color}22` }]}
            >
              <CategoryIcon
                icon={icon || null}
                color={color}
                fallback={
                  <HugeiconsIcon icon={Add01Icon} size={20} color={color} />
                }
              />
            </View>
            <Text numberOfLines={1} style={styles.previewName}>
              {trimmedName || t('groups.settings.preview')}
            </Text>
          </View>
          {category && expenseCount === 0 ? (
            <Button
              variant="outline"
              style={styles.deleteButton}
              disabled={isDeleting}
              onPress={() => onDelete(category)}
            >
              <HugeiconsIcon icon={Delete02Icon} size={16} color="#EF4444" />
              <Text style={styles.deleteText}>
                {t(
                  isDeleting
                    ? 'groups.settings.deletingCategory'
                    : 'groups.settings.deleteCategory',
                )}
              </Text>
            </Button>
          ) : null}
          {category && expenseCount > 0 ? (
            <View style={styles.move}>
              <Button
                variant="outline"
                style={styles.moveButton}
                onPress={() => onMoveExpenses(category)}
              >
                <HugeiconsIcon
                  icon={ArrowDataTransferHorizontalIcon}
                  size={16}
                  color={colors.heading}
                />
                <Text style={styles.moveText}>
                  {t('groups.settings.moveExpenses')}
                </Text>
              </Button>
              <Text style={styles.moveCopy}>
                {t('groups.settings.moveExpensesCopy', { count: expenseCount })}
              </Text>
            </View>
          ) : null}
          <Button
            disabled={!trimmedName || isSaving}
            onPress={() => onSave({ name: trimmedName, icon, color })}
          >
            <Text style={styles.saveText}>
              {category
                ? t(
                    isSaving
                      ? 'groups.settings.savingCategory'
                      : 'common.saveChanges',
                  )
                : t(
                    isSaving
                      ? 'groups.settings.creatingCategory'
                      : 'groups.settings.saveCategory',
                  )}
            </Text>
          </Button>
        </ScrollView>
      </DrawerContent>
    </Drawer>
  );
}

function IconChoice({
  active,
  label,
  onPress,
  children,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.iconChoice, active ? styles.iconChoiceActive : null]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  body: { gap: 20, paddingBottom: 20 },
  field: { gap: 8 },
  label: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  pickerLabel: { marginBottom: 12 },
  input: {
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    fontSize: 16,
    height: 48,
  },
  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  iconChoice: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  iconChoiceActive: { borderColor: colors.heading },
  emojiField: {
    alignItems: 'center',
    borderColor: '#E5E7EB',
    borderRadius: 999,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingLeft: 16,
  },
  emojiLabel: { color: colors.muted, fontSize: 14, fontWeight: '500' },
  emojiInput: {
    backgroundColor: 'transparent',
    borderWidth: 0,
    flex: 1,
    fontSize: 20,
  },
  colors: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  colorRing: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  colorRingActive: { borderColor: '#FF4D6A' },
  colorDot: { borderRadius: 14, height: 28, width: 28 },
  preview: {
    alignItems: 'center',
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 16,
    padding: 16,
  },
  previewIcon: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  previewName: {
    color: colors.heading,
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: { borderColor: '#FECACA' },
  deleteText: { color: '#EF4444', fontSize: 14, fontWeight: '500' },
  move: { gap: 12 },
  moveButton: { borderColor: '#DBE4F0' },
  moveText: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  moveCopy: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 20,
    paddingHorizontal: 8,
  },
  saveText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
