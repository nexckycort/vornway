import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors, shadows } from '@/theme';

export type SettleOption = {
  key: string;
  fromMemberId: string;
  fromName: string;
  toMemberId: string;
  toName: string;
  amount: number;
  currency: string;
};

export type SettleCounterpart = { name: string; image: string | null };

export function DebtSection({
  title,
  items,
  counterpartOf,
  amountLabelOf,
  tone,
  onSelect,
}: {
  title: string;
  items: SettleOption[];
  counterpartOf: (option: SettleOption) => SettleCounterpart;
  amountLabelOf: (option: SettleOption) => string;
  tone: 'owed' | 'owing';
  onSelect: (option: SettleOption) => void;
}) {
  if (items.length === 0) return null;
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>
      {items.map((item) => {
        const counterpart = counterpartOf(item);
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            onPress={() => onSelect(item)}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <SettleAvatar name={counterpart.name} image={counterpart.image} />
            <View style={styles.body}>
              <Text numberOfLines={1} style={styles.name}>
                {counterpart.name}
              </Text>
              <Text
                style={[
                  styles.amount,
                  tone === 'owed' ? styles.owed : styles.owing,
                ]}
              >
                {amountLabelOf(item)}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SettleAvatar({ name, image }: SettleCounterpart) {
  if (image) {
    return (
      <Image
        source={{ uri: image }}
        accessibilityLabel={name}
        contentFit="cover"
        style={styles.avatar}
      />
    );
  }
  return (
    <View style={[styles.avatar, styles.avatarFallback]}>
      <Text style={styles.initials}>{settleInitials(name)}</Text>
    </View>
  );
}

function settleInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  title: { color: '#1F2937', fontSize: 20, fontWeight: '500', lineHeight: 24 },
  card: {
    ...shadows.card,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E8EDF3',
    borderRadius: 22,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  pressed: { opacity: 0.85 },
  body: { flex: 1, minWidth: 0 },
  name: { color: '#111827', fontSize: 16, fontWeight: '600' },
  amount: { fontSize: 14, marginTop: 4 },
  owed: { color: '#10B981' },
  owing: { color: '#EF4444' },
  avatar: { borderRadius: 24, height: 48, width: 48 },
  avatarFallback: {
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
  },
  initials: { color: '#374151', fontSize: 18, fontWeight: '500' },
});
