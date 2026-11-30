import { Cancel01Icon, ImageAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { api } from '@/lib/api';
import { type MessageKey, useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { PageLayout, pageStyles } from '../components/page-layout';

const groupTypes: { value: string; label: MessageKey }[] = [
  { value: 'viajes', label: 'groups.form.typeTrip' },
  { value: 'personal', label: 'groups.form.typePersonal' },
  { value: 'otros', label: 'groups.form.typeOther' },
];

export default function GroupEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { replace } = useRouter();
  const queryClient = useQueryClient();
  const { t } = useI18n();
  const [name, setName] = useState('');
  const [type, setType] = useState('viajes');
  const [description, setDescription] = useState('');
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const hydratedRef = useRef(false);
  const groupQuery = useQuery({
    ...api.groups.get.queryOptions({ params: { id: id ?? '' } }),
    enabled: Boolean(id),
  });
  const group = groupQuery.data ?? null;
  useEffect(() => {
    if (!group || hydratedRef.current) return;
    hydratedRef.current = true;
    setName(group.name);
    setType(group.type || 'viajes');
    setDescription(group.description ?? '');
    setImageDataUrl(null);
  }, [group]);
  const mutation = useMutation({
    mutationFn: () =>
      api.groups.update.request({
        params: { id: id ?? '' },
        payload: {
          name: name.trim(),
          type: type.trim(),
          description: description.trim() || undefined,
          ...(imageDataUrl
            ? { image: { dataUrl: imageDataUrl, fileName: 'group-image.jpg' } }
            : {}),
        },
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['home-summary'] }),
        queryClient.invalidateQueries({ queryKey: api.groups.key() }),
      ]);
      replace(`/groups/${id}` as never);
    },
  });
  async function chooseImage() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      base64: true,
      quality: 0.8,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset?.base64) {
      setImageDataUrl(
        `data:${asset.mimeType ?? 'image/jpeg'};base64,${asset.base64}`,
      );
    }
  }
  const previewImage = imageDataUrl ?? group?.imageUrl ?? null;
  const goBack = () => replace(`/groups/${id}` as never);

  if (groupQuery.isLoading) {
    return (
      <PageLayout title={t('groups.form.editTitle')} onBack={goBack}>
        <View style={pageStyles.centered}>
          <Text style={pageStyles.muted}>{t('groups.form.loading')}</Text>
        </View>
      </PageLayout>
    );
  }

  if (groupQuery.isError || !group) {
    return (
      <PageLayout title={t('groups.form.editTitle')} onBack={goBack}>
        <View style={[pageStyles.centered, styles.errorState]}>
          <View style={[pageStyles.errorBox, styles.fullWidth]}>
            <Text style={pageStyles.errorText}>
              {t('groups.settings.loadError')}
            </Text>
          </View>
          <Button
            variant="outline"
            style={styles.fullWidth}
            onPress={() => void groupQuery.refetch()}
          >
            <Text style={pageStyles.outlineText}>{t('common.retry')}</Text>
          </Button>
        </View>
      </PageLayout>
    );
  }

  return (
    <PageLayout title={t('groups.form.editTitle')} onBack={goBack}>
      <ScrollView
        contentContainerStyle={[pageStyles.content, styles.form]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.field}>
          <Text style={styles.label}>{t('groups.form.name')}</Text>
          <Input
            value={name}
            onChangeText={setName}
            placeholder={t('groups.form.namePlaceholder')}
            maxLength={120}
            style={styles.input}
          />
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>{t('groups.form.type')}</Text>
          <View style={styles.types}>
            {groupTypes.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ selected: type === option.value }}
                onPress={() => setType(option.value)}
                style={[
                  styles.type,
                  type === option.value ? styles.typeActive : null,
                ]}
              >
                <Text
                  style={[
                    styles.typeText,
                    type === option.value ? styles.typeTextActive : null,
                  ]}
                >
                  {t(option.label)}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>
            {t('groups.form.descriptionOptional')}
          </Text>
          <Textarea
            value={description}
            onChangeText={setDescription}
            placeholder={t('groups.form.descriptionPlaceholder')}
            maxLength={400}
            style={styles.textarea}
          />
        </View>
        <View style={styles.imageCard}>
          <View style={styles.imageRow}>
            <View style={styles.preview}>
              {previewImage ? (
                <Image
                  source={{ uri: previewImage }}
                  style={styles.previewImage}
                  contentFit="cover"
                  accessibilityLabel={t('groups.form.selectedImageAlt')}
                />
              ) : (
                <HugeiconsIcon
                  icon={ImageAdd01Icon}
                  size={24}
                  color={colors.subtle}
                />
              )}
            </View>
            <View style={styles.imageCopy}>
              <Text style={styles.label}>{t('groups.form.imageTitle')}</Text>
              <Text style={styles.hint}>{t('groups.form.imageCopy')}</Text>
            </View>
          </View>
          <View style={styles.imageActions}>
            <Button
              variant="outline"
              style={styles.grow}
              onPress={() => void chooseImage()}
            >
              <Text style={pageStyles.outlineText}>
                {t(
                  previewImage
                    ? 'groups.detail.changeImage'
                    : 'groups.form.uploadImage',
                )}
              </Text>
            </Button>
            {imageDataUrl ? (
              <Button
                variant="ghost"
                size="icon"
                accessibilityLabel={t('common.cancel')}
                onPress={() => setImageDataUrl(null)}
              >
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={16}
                  color={colors.muted}
                />
              </Button>
            ) : null}
          </View>
        </View>
      </ScrollView>
      <View style={styles.footer}>
        <Button
          size="lg"
          disabled={mutation.isPending || !name.trim()}
          onPress={() =>
            mutation.mutate(undefined, {
              onError: () => Alert.alert(t('groups.form.updateFailed')),
            })
          }
        >
          {mutation.isPending ? (
            <Spinner color={colors.primaryForeground} />
          ) : (
            <Text style={pageStyles.primaryText}>
              {t('common.saveChanges')}
            </Text>
          )}
        </Button>
      </View>
    </PageLayout>
  );
}

const styles = StyleSheet.create({
  form: { gap: 20 },
  field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, fontWeight: '500' },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    fontSize: 14,
    height: 48,
  },
  types: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  type: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  typeActive: { borderColor: colors.primary },
  typeText: { color: colors.text, fontSize: 14 },
  typeTextActive: { color: colors.primary, fontWeight: '500' },
  textarea: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    fontSize: 14,
    minHeight: 96,
  },
  imageCard: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    gap: 16,
    padding: 16,
  },
  imageRow: { alignItems: 'flex-start', flexDirection: 'row', gap: 12 },
  preview: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#CBD5E1',
    borderRadius: 18,
    borderStyle: 'dashed',
    borderWidth: 1,
    height: 64,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 64,
  },
  previewImage: { height: '100%', width: '100%' },
  imageCopy: { flex: 1, gap: 4, minWidth: 0 },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 20 },
  imageActions: { flexDirection: 'row', gap: 8 },
  grow: { flex: 1 },
  footer: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorState: { alignItems: 'stretch', gap: 16 },
  fullWidth: { alignSelf: 'stretch' },
});
