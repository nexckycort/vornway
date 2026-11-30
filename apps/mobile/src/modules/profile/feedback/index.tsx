import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageHeader } from '@/components/ui/page-header';
import { Spinner } from '@/components/ui/spinner';
import { api } from '@/lib/api';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { type DraftImage, FeedbackForm } from './feedback-form';
import { FeedbackList } from './feedback-list';
import { FeedbackTypeSelector } from './feedback-type-selector';
import type { FeedbackItem, FeedbackType } from './feedback.types';

export default function FeedbackScreen() {
  const { replace } = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ type?: string }>();
  const [type, setType] = useState<FeedbackType>(
    params.type === 'FEATURE_REQUEST' ? 'FEATURE_REQUEST' : 'BUG',
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<DraftImage[]>([]);
  const feedbackQuery = useInfiniteQuery(
    api.feedback.list.infiniteQueryOptions({ query: { limit: 20 } }),
  );
  const submitMutation = useMutation({
    ...api.feedback.create.mutationOptions(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: api.feedback.key() });
      setTitle('');
      setDescription('');
      setImages([]);
      Alert.alert(
        t(
          type === 'BUG'
            ? 'profile.feedback.bugSubmitted'
            : 'profile.feedback.featureSubmitted',
        ),
      );
    },
  });
  const deleteMutation = useMutation({
    ...api.feedback.delete.mutationOptions(),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: api.feedback.key() }),
  });
  const items = (
    feedbackQuery.data?.pages.flatMap((page) => page.data) ?? []
  ).filter((item) => item.type === type);

  async function chooseImages() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 5 - images.length,
      base64: true,
      quality: 0.7,
    });
    if (result.canceled) return;
    setImages((current) =>
      [
        ...current,
        ...result.assets
          .filter((asset) => asset.base64)
          .map((asset) => ({
            uri: asset.uri,
            dataUrl: `data:image/jpeg;base64,${asset.base64}`,
          })),
      ].slice(0, 5),
    );
  }

  function submit() {
    if (!title.trim()) {
      Alert.alert(t('profile.feedback.titleRequired'));
      return;
    }
    if (!description.trim()) {
      Alert.alert(
        t(
          type === 'BUG'
            ? 'profile.feedback.bugDescriptionRequired'
            : 'profile.feedback.featureDescriptionRequired',
        ),
      );
      return;
    }
    submitMutation.mutate(
      {
        payload: {
          type,
          title: title.trim(),
          description: description.trim(),
          images: images.map((image) => ({ dataUrl: image.dataUrl })),
        },
      },
      {
        onError: () =>
          Alert.alert(
            t('profile.feedback.submitFailed'),
            t('profile.tryAgain'),
          ),
      },
    );
  }

  function remove(item: FeedbackItem) {
    Alert.alert(
      t('profile.feedback.deleteTitle'),
      t('profile.feedback.deleteCopy'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: () => {
            deleteMutation.mutate(
              { params: { feedbackId: item.id } },
              {
                onError: () =>
                  Alert.alert(
                    t('profile.feedback.deleteFailed'),
                    t('profile.tryAgain'),
                  ),
              },
            );
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <PageHeader
        title={t('profile.feedback.title')}
        onBack={() => replace('/profile' as never)}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        onMomentumScrollEnd={(event) => {
          const { layoutMeasurement, contentOffset, contentSize } =
            event.nativeEvent;
          if (
            layoutMeasurement.height + contentOffset.y >=
              contentSize.height - 160 &&
            feedbackQuery.hasNextPage &&
            !feedbackQuery.isFetchingNextPage
          ) {
            void feedbackQuery.fetchNextPage();
          }
        }}
      >
        <FeedbackTypeSelector value={type} onChange={setType} />
        <FeedbackForm
          type={type}
          title={title}
          description={description}
          images={images}
          isSubmitting={submitMutation.isPending}
          onTitleChange={setTitle}
          onDescriptionChange={setDescription}
          onAddImages={() => void chooseImages()}
          onRemoveImage={(uri) =>
            setImages((current) => current.filter((image) => image.uri !== uri))
          }
          onSubmit={submit}
        />
        <FeedbackList
          items={items}
          isLoading={feedbackQuery.isLoading}
          isError={feedbackQuery.isError}
          emptyCopy={t(
            type === 'BUG'
              ? 'profile.feedback.emptyBugs'
              : 'profile.feedback.emptyFeatures',
          )}
          onRetry={() => void feedbackQuery.refetch()}
          onDelete={remove}
        />
        {feedbackQuery.isFetchingNextPage ? (
          <Spinner color={colors.primary} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.card, flex: 1 },
  content: { gap: 24, paddingBottom: 152, paddingHorizontal: 24 },
});
