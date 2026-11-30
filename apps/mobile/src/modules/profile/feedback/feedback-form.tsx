import { Cancel01Icon, ImageAdd01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Text } from '@/components/ui/text';
import { Textarea } from '@/components/ui/textarea';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { sectionStyle } from '../profile.styles';
import type { FeedbackType } from './feedback.types';

export type DraftImage = { uri: string; dataUrl: string };

export function FeedbackForm({
  type,
  title,
  description,
  images,
  isSubmitting,
  onTitleChange,
  onDescriptionChange,
  onAddImages,
  onRemoveImage,
  onSubmit,
}: {
  type: FeedbackType;
  title: string;
  description: string;
  images: DraftImage[];
  isSubmitting: boolean;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onAddImages: () => void;
  onRemoveImage: (uri: string) => void;
  onSubmit: () => void;
}) {
  const { t } = useI18n();
  const isBug = type === 'BUG';

  return (
    <View style={styles.card}>
      <View style={styles.field}>
        <Text style={styles.label}>{t('profile.feedback.titleLabel')}</Text>
        <Input
          value={title}
          onChangeText={onTitleChange}
          placeholder={t(
            isBug
              ? 'profile.feedback.bugTitlePlaceholder'
              : 'profile.feedback.featureTitlePlaceholder',
          )}
          style={styles.input}
        />
      </View>
      <View style={styles.field}>
        <Text style={styles.label}>
          {t('profile.feedback.descriptionLabel')}
        </Text>
        <Textarea
          multiline
          value={description}
          onChangeText={onDescriptionChange}
          placeholder={t(
            isBug
              ? 'profile.feedback.bugDescriptionPlaceholder'
              : 'profile.feedback.featureDescriptionPlaceholder',
          )}
          placeholderTextColor={colors.subtle}
          style={[styles.input, styles.textarea]}
        />
      </View>
      <View style={styles.field}>
        <View style={styles.attachmentHeader}>
          <Text style={styles.label}>{t('profile.feedback.images')}</Text>
          <Text style={styles.count}>
            {t('profile.feedback.attachmentsCount', { count: images.length })}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          disabled={images.length >= 5}
          onPress={onAddImages}
          style={[
            styles.addImages,
            images.length >= 5 ? styles.disabled : null,
          ]}
        >
          <HugeiconsIcon icon={ImageAdd01Icon} size={16} color="#475569" />
          <Text style={styles.addImagesText}>
            {t('profile.feedback.addImages')}
          </Text>
        </Pressable>
        {images.length > 0 ? (
          <View style={styles.imageGrid}>
            {images.map((image) => (
              <View key={image.uri} style={styles.previewWrap}>
                <Image source={{ uri: image.uri }} style={styles.preview} />
                <Pressable
                  accessibilityLabel={t('profile.feedback.removeImageAria')}
                  accessibilityRole="button"
                  onPress={() => onRemoveImage(image.uri)}
                  style={styles.removeImage}
                >
                  <HugeiconsIcon
                    icon={Cancel01Icon}
                    size={16}
                    color={colors.primaryForeground}
                  />
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      <Button disabled={isSubmitting} onPress={onSubmit} size="lg">
        {isSubmitting ? <Spinner color={colors.primaryForeground} /> : null}
        <Text style={styles.submitText}>
          {isSubmitting
            ? t('profile.feedback.submitting')
            : t(
                isBug
                  ? 'profile.feedback.submitBug'
                  : 'profile.feedback.submitFeature',
              )}
        </Text>
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { ...sectionStyle, gap: 16, padding: 16 },
  field: { gap: 8 },
  label: { color: colors.foreground, fontSize: 14, fontWeight: '600' },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    fontSize: 14,
    height: 48,
  },
  textarea: {
    height: 140,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  attachmentHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
  },
  count: { color: colors.muted, fontSize: 12 },
  addImages: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: '#CBD5E1',
    borderRadius: radii['2xl'],
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 48,
    justifyContent: 'center',
  },
  disabled: { opacity: 0.5 },
  addImagesText: { color: '#475569', fontSize: 14, fontWeight: '500' },
  imageGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 4 },
  previewWrap: {
    aspectRatio: 1,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    overflow: 'hidden',
    width: '30.5%',
  },
  preview: { height: '100%', width: '100%' },
  removeImage: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: radii.full,
    height: 28,
    justifyContent: 'center',
    position: 'absolute',
    right: 8,
    top: 8,
    width: 28,
  },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
