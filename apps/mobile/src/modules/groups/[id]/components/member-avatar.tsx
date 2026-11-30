import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';
import { getInitials } from './group-format';

type Tone = 'neutral' | 'accent';

export function MemberAvatar({
  name,
  image,
  size = 48,
  tone = 'neutral',
}: {
  name: string;
  image?: string | null;
  size?: number;
  tone?: Tone;
}) {
  const shape = { borderRadius: size / 2, height: size, width: size };
  if (image) {
    return (
      <Image
        source={{ uri: image }}
        style={[styles.image, shape]}
        contentFit="cover"
        accessibilityLabel={name}
      />
    );
  }
  return (
    <View style={[styles.fallback, toneStyles[tone], shape]}>
      <Text style={[styles.initials, tone === 'accent' && styles.accentText]}>
        {tone === 'accent'
          ? name.charAt(0).toUpperCase() || '?'
          : getInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { borderColor: '#E5E7EB', borderWidth: 1 },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.heading, fontSize: 14, fontWeight: '600' },
  accentText: { color: colors.primary, fontSize: 16 },
});

const toneStyles = StyleSheet.create({
  neutral: {
    backgroundColor: colors.surface,
    borderColor: '#E5E7EB',
    borderWidth: 1,
  },
  accent: { backgroundColor: '#F0F0FF' },
});
