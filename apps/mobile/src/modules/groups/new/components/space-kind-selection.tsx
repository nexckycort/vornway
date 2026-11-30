import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';
import { GradientProgress, StepHeader } from './step-header';

export type SpaceKind = 'espacio' | 'personal';

const KINDS = [
  {
    value: 'espacio',
    title: 'groups.form.sharedSpace',
    copy: 'groups.form.sharedSpaceCopy',
    image: require('@/assets/images/groups/group-space-shared.webp'),
  },
  {
    value: 'personal',
    title: 'groups.form.personalSpace',
    copy: 'groups.form.personalSpaceCopy',
    image: require('@/assets/images/groups/group-space-personal.webp'),
  },
] as const;

export function SpaceKindSelection({
  selected,
  onSelect,
  onBack,
  onContinue,
}: {
  selected: SpaceKind | null;
  onSelect: (kind: SpaceKind) => void;
  onBack: () => void;
  onContinue: () => void;
}) {
  const { t } = useI18n();
  return (
    <SafeAreaView style={styles.screen}>
      <StepHeader
        stepLabel={t('groups.form.selectionStep')}
        title={t('groups.form.selectionTitle')}
        backLabel={t('groups.form.back')}
        onBack={onBack}
      >
        <GradientProgress value={0.5} />
      </StepHeader>
      <View style={styles.body}>
        <Text style={styles.copy}>{t('groups.form.selectionCopy')}</Text>
        {KINDS.map((kind) => {
          const isSelected = selected === kind.value;
          return (
            <Pressable
              key={kind.value}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(kind.value)}
              style={[styles.card, isSelected && styles.cardSelected]}
            >
              <View style={[styles.check, isSelected && styles.checkSelected]}>
                {isSelected ? <Text style={styles.checkMark}>✓</Text> : null}
              </View>
              <Text style={styles.cardTitle}>{t(kind.title)}</Text>
              <Text style={styles.cardCopy}>{t(kind.copy)}</Text>
              <Image
                source={kind.image}
                contentFit="contain"
                style={styles.illustration}
              />
            </Pressable>
          );
        })}
      </View>
      <View style={styles.footer}>
        <Button disabled={!selected} onPress={onContinue}>
          <Text style={styles.continue}>{t('common.continue')}</Text>
        </Button>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.card, flex: 1 },
  body: { flex: 1, gap: 16, padding: 16 },
  copy: {
    color: '#171717',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
  },
  card: {
    backgroundColor: colors.card,
    borderColor: '#EBEBEB',
    borderRadius: 24,
    borderWidth: 2,
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    padding: 16,
  },
  cardSelected: { backgroundColor: '#FFF0F2', borderColor: '#FF658A' },
  check: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    borderWidth: 1,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    top: 16,
    width: 24,
  },
  checkSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkMark: {
    color: colors.primaryForeground,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 16,
  },
  cardTitle: {
    color: '#171717',
    fontSize: 16,
    fontWeight: '600',
    paddingRight: 36,
  },
  cardCopy: {
    color: '#737373',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    maxWidth: 300,
  },
  illustration: { flex: 1, marginTop: 12, minHeight: 0, width: '100%' },
  footer: {
    backgroundColor: colors.card,
    borderTopColor: '#EDEDED',
    borderTopWidth: 1,
    paddingBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  continue: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '600',
  },
});
