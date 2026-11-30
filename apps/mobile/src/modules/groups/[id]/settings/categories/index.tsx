import { Add01Icon, ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { isDefaultCategoryIcon } from '../../components/category-icon';
import { PageLayout, pageStyles } from '../../components/page-layout';
import { CategoryCard, categoryCardStyles } from './category-card';
import {
  type CategoryDraft,
  CategoryEditorDrawer,
  type EditableCategory,
} from './category-editor-drawer';
import { MoveExpensesDrawer } from './move-expenses-drawer';

type Editor = { category: EditableCategory | null };

export default function GroupCategoriesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { replace } = useRouter();
  const { t } = useI18n();
  const [editor, setEditor] = useState<Editor | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const categories = groupQuery.data?.categories ?? [];
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: api.groups.key() });
  const createMutation = useMutation({
    mutationFn: (draft: CategoryDraft) =>
      api.groups.createCategory.request({
        params: { id: id ?? '' },
        payload: {
          name: draft.name,
          ...(draft.icon ? { icon: draft.icon } : {}),
          color: draft.color,
        },
      }),
    onSuccess: async () => {
      await refresh();
      setEditor(null);
    },
  });
  const updateMutation = useMutation({
    mutationFn: ({
      categoryId,
      draft,
    }: {
      categoryId: string;
      draft: CategoryDraft;
    }) =>
      api.groups.updateCategory.request({
        params: { id: id ?? '', categoryId },
        payload: {
          name: draft.name,
          icon: draft.icon || null,
          color: draft.color,
        },
      }),
    onSuccess: async () => {
      await refresh();
      setEditor(null);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) =>
      api.groups.removeCategory.request({
        params: { id: id ?? '', categoryId },
      }),
    onSuccess: async () => {
      await refresh();
      setEditor(null);
    },
  });
  const moveMutation = useMutation({
    mutationFn: (targetCategoryId: string | null) => {
      if (!movingId) throw new Error('invalid');
      return api.groups.moveCategoryExpenses.request({
        params: { id: id ?? '', categoryId: movingId },
        payload: { targetCategoryId },
      });
    },
    onSuccess: async () => {
      await refresh();
      setMovingId(null);
    },
  });
  const save = (draft: CategoryDraft) => {
    const category = editor?.category;
    if (!category) {
      createMutation.mutate(draft, {
        onError: () => Alert.alert(t('groups.settings.createCategoryFailed')),
      });
      return;
    }
    updateMutation.mutate(
      { categoryId: category.id, draft },
      {
        onError: () => Alert.alert(t('groups.settings.updateCategoryFailed')),
      },
    );
  };
  const confirmDelete = (category: EditableCategory) =>
    Alert.alert(
      t('groups.settings.deleteCategory'),
      t('groups.settings.deleteCategoryConfirm', { name: category.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('groups.detail.delete'),
          style: 'destructive',
          onPress: () => deleteMutation.mutate(category.id),
        },
      ],
    );

  return (
    <PageLayout
      title={t('groups.settings.categoriesTitle')}
      onBack={() => replace(`/groups/${id}/settings` as never)}
    >
      {groupQuery.isLoading ? (
        <View style={pageStyles.centered}>
          <Spinner color={colors.primary} />
        </View>
      ) : groupQuery.isError ? (
        <View style={[pageStyles.centered, styles.errorState]}>
          <View style={pageStyles.errorBox}>
            <Text style={pageStyles.errorText}>
              {t('groups.settings.categoriesLoadError')}
            </Text>
          </View>
          <Button variant="outline" onPress={() => void groupQuery.refetch()}>
            <Text style={pageStyles.outlineText}>{t('common.retry')}</Text>
          </Button>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.intro}>
            <Text style={styles.groupName}>{groupQuery.data?.name}</Text>
            <Text style={styles.introTitle}>
              {t('groups.settings.manageCategoriesTitle')}
            </Text>
            <Text style={styles.introCopy}>
              {t('groups.settings.manageCategoriesCopy')}
            </Text>
          </View>
          <View style={styles.body}>
            <Pressable
              accessibilityRole="button"
              onPress={() => setEditor({ category: null })}
              style={styles.createCard}
            >
              <View style={styles.createIcon}>
                <HugeiconsIcon icon={Add01Icon} size={20} color="#E11D48" />
              </View>
              <View style={styles.createCopy}>
                <Text style={styles.createTitle}>
                  {t('groups.settings.createNewCategory')}
                </Text>
                <Text style={styles.createSubtitle}>
                  {t('groups.settings.createNewCategoryCopy')}
                </Text>
              </View>
              <HugeiconsIcon
                icon={ChevronRightIcon}
                size={16}
                color={colors.subtle}
              />
            </Pressable>
            {categories.length === 0 ? (
              <View style={styles.empty}>
                <Text style={styles.emptyText}>
                  {t('groups.settings.emptyCategories')}
                </Text>
              </View>
            ) : null}
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                name={category.name}
                icon={category.icon}
                color={category.color}
                subtitle={`${t(
                  !category.icon
                    ? 'groups.settings.noIcon'
                    : isDefaultCategoryIcon(category.icon)
                      ? 'groups.settings.defaultIcon'
                      : 'groups.settings.customEmoji',
                )}${
                  category.expenseCount > 0
                    ? ` · ${t('groups.settings.expenseCount', { count: category.expenseCount })}`
                    : ''
                }`}
                trailing={
                  <View
                    style={[
                      categoryCardStyles.colorSwatch,
                      { backgroundColor: category.color ?? colors.surface },
                    ]}
                  />
                }
                onPress={() => setEditor({ category })}
              />
            ))}
          </View>
        </ScrollView>
      )}
      {editor ? (
        <CategoryEditorDrawer
          key={editor.category?.id ?? 'new'}
          category={editor.category}
          isSaving={createMutation.isPending || updateMutation.isPending}
          isDeleting={deleteMutation.isPending}
          onClose={() => setEditor(null)}
          onSave={save}
          onDelete={confirmDelete}
          onMoveExpenses={(category) => {
            setEditor(null);
            setMovingId(category.id);
          }}
        />
      ) : null}
      <MoveExpensesDrawer
        open={movingId !== null}
        targets={categories.filter((category) => category.id !== movingId)}
        isMoving={moveMutation.isPending}
        onClose={() => setMovingId(null)}
        onMove={(targetCategoryId) => moveMutation.mutate(targetCategoryId)}
      />
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingBottom: 24 },
  intro: {
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
    borderTopWidth: 1,
    padding: 16,
  },
  groupName: {
    color: colors.muted,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  introTitle: {
    color: colors.heading,
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  introCopy: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  body: { gap: 12, paddingHorizontal: 16, paddingTop: 20 },
  createCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#CBD5E1',
    borderRadius: 24,
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
    padding: 16,
  },
  createIcon: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 22,
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.05)',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  createCopy: { flex: 1, minWidth: 0 },
  createTitle: { color: colors.heading, fontSize: 14, fontWeight: '500' },
  createSubtitle: { color: colors.muted, fontSize: 12 },
  empty: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  emptyText: { color: colors.muted, fontSize: 14, textAlign: 'center' },
  errorState: { alignItems: 'stretch', gap: 16 },
});
