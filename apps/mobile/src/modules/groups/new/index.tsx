import { ArrowLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { SegmentedControl } from '@/modules/groups/[id]/reports/components/segmented-control';
import { colors } from '@/theme';
import {
  type SpaceKind,
  SpaceKindSelection,
} from './components/space-kind-selection';
import {
  createGroupDraftId,
  loadGroupDraft,
  saveGroupDraft,
} from './group-create-draft';

export default function GroupCreateScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { draftId, from } = useLocalSearchParams<{
    draftId?: string;
    from?: 'home' | 'groups';
  }>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [spaceType, setSpaceType] = useState<SpaceKind>('espacio');
  const [selectedSpaceType, setSelectedSpaceType] = useState<SpaceKind | null>(
    draftId ? 'espacio' : null,
  );
  const [step, setStep] = useState<'selection' | 'details'>(
    draftId ? 'details' : 'selection',
  );
  useEffect(() => {
    if (!draftId) return;
    void loadGroupDraft(draftId).then((draft) => {
      if (!draft) return;
      setName(draft.name);
      setDescription(draft.description);
      setSpaceType(draft.type);
      setStep('details');
    });
  }, [draftId]);
  const leave = () =>
    router.replace(
      from === 'home' ? ('/(tabs)' as never) : ('/spaces' as never),
    );
  async function submit() {
    if (!name.trim()) return;
    const nextDraftId = draftId ?? createGroupDraftId();
    await saveGroupDraft(nextDraftId, {
      name: name.trim(),
      type: spaceType,
      description: description.trim(),
    });
    router.push({
      pathname: '/groups/new/participants',
      params: {
        name: name.trim(),
        type: spaceType,
        description: description.trim(),
        draftId: nextDraftId,
        from: from === 'home' ? 'home' : 'groups',
      },
    } as never);
  }
  if (step === 'selection') {
    return (
      <SpaceKindSelection
        selected={selectedSpaceType}
        onSelect={(kind) => {
          setSpaceType(kind);
          setSelectedSpaceType(kind);
        }}
        onBack={leave}
        onContinue={() => setStep('details')}
      />
    );
  }
  const kinds = [
    ['espacio', t('groups.form.sharedSpace')],
    ['personal', t('groups.form.personalSpace')],
  ] as const;
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          <Pressable
            accessibilityRole="button"
            onPress={leave}
            style={styles.back}
          >
            <HugeiconsIcon icon={ArrowLeftIcon} size={16} color={colors.text} />
            <Text style={styles.backText}>{t('groups.form.back')}</Text>
          </Pressable>
          <Text style={styles.title}>{t('groups.form.newTitle')}</Text>
          <Text style={styles.subtitle}>{t('groups.form.newCopy')}</Text>
          <View style={styles.fields}>
            <View style={styles.field}>
              <Text style={styles.label}>{t('groups.form.name')}</Text>
              <Input
                autoFocus
                value={name}
                onChangeText={setName}
                placeholder={t('groups.form.namePlaceholder')}
                maxLength={120}
                style={styles.input}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>
                {t('groups.form.descriptionOptional')}
              </Text>
              <Input
                multiline
                value={description}
                onChangeText={setDescription}
                placeholder={t('groups.form.descriptionPlaceholder')}
                maxLength={400}
                textAlignVertical="top"
                style={[styles.input, styles.textarea]}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>{t('groups.form.type')}</Text>
              <SegmentedControl
                options={kinds}
                value={spaceType}
                onChange={setSpaceType}
              />
            </View>
          </View>
        </ScrollView>
        <View style={styles.footer}>
          <Button disabled={!name.trim()} onPress={submit}>
            <Text style={styles.continue}>{t('common.continue')}</Text>
          </Button>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 24, paddingHorizontal: 16, paddingTop: 24 },
  back: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  backText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  title: {
    color: colors.foreground,
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  subtitle: { color: colors.muted, fontSize: 14, marginTop: 4 },
  fields: { gap: 20, marginTop: 24 },
  field: { gap: 8 },
  label: { color: colors.text, fontSize: 14, fontWeight: '500' },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 18,
    fontSize: 14,
    height: 48,
  },
  textarea: { height: 96, paddingTop: 12 },
  footer: {
    backgroundColor: colors.background,
    borderTopColor: colors.border,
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
