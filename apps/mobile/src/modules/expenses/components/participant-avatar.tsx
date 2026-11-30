import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';

export function ParticipantAvatar({
  name,
  image,
  size = 36,
}: {
  name: string;
  image?: string | null;
  size?: number;
}) {
  const shape = { borderRadius: size / 2, height: size, width: size };
  if (image) {
    return <Image source={{ uri: image }} style={shape} contentFit="cover" />;
  }
  return (
    <View style={[styles.fallback, shape]}>
      <Text style={styles.initials}>{initials(name)}</Text>
    </View>
  );
}

export function initials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
  },
  initials: { color: '#4B5563', fontSize: 14, fontWeight: '500' },
});
