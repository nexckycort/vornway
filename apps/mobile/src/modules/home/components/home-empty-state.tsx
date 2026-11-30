import { Add01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';

export function HomeEmptyState({ onCreate }: { onCreate: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.container}>
      <View style={styles.logoStack}>
        <View style={styles.logoPink} />
        <View style={styles.logoWhite} />
        <View style={styles.logoWrap}>
          <Image
            source={require('@/assets/images/home/logo.webp')}
            style={styles.logo}
            contentFit="cover"
          />
        </View>
      </View>
      <Text style={styles.title}>{t('home.emptyTitle')}</Text>
      <Text style={styles.copy}>{t('home.emptyCopy')}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={onCreate}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <HugeiconsIcon icon={Add01Icon} size={20} color="#202124" />
        <Text style={styles.buttonText}>{t('home.createNewGroup')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 380,
    minHeight: 420,
    width: '100%',
  },
  logoStack: { height: 128, width: 128 },
  logoPink: {
    boxShadow: '0 14px 28px rgba(222, 3, 77, 0.22)',
    backgroundColor: colors.primary,
    borderRadius: radii['3xl'],
    height: 80,
    position: 'absolute',
    right: 8,
    top: 16,
    width: 80,
  },
  logoWhite: {
    boxShadow: '0 18px 36px rgba(0, 0, 0, 0.05)',
    backgroundColor: colors.card,
    borderColor: '#F1F1F1',
    borderRadius: radii['3xl'],
    borderWidth: 1,
    height: 80,
    left: 16,
    position: 'absolute',
    top: 32,
    width: 80,
  },
  logoWrap: {
    boxShadow: '0 12px 24px rgba(0, 0, 0, 0.08)',
    backgroundColor: colors.card,
    borderRadius: radii['2xl'],
    height: 64,
    left: 32,
    position: 'absolute',
    top: 32,
    width: 64,
  },
  logo: { borderRadius: radii['2xl'], height: 64, width: 64 },
  title: {
    color: '#202124',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
    marginTop: 20,
    textAlign: 'center',
  },
  copy: {
    color: '#5E5E5E',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 320,
    textAlign: 'center',
  },
  button: {
    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E8E8E8',
    borderRadius: radii.full,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 48,
    justifyContent: 'center',
    marginTop: 16,
    width: '100%',
  },
  pressed: { transform: [{ translateY: 1 }] },
  buttonText: { color: '#202124', fontSize: 16, fontWeight: '500' },
});
