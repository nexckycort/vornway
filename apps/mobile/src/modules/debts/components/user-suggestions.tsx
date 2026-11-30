import type { ApiSuccess } from '@vornway/api-client';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors, radii, shadows } from '@/theme';
import { debtPalette } from './styles';

type User = ApiSuccess<'users', 'search'>['data'][number];

export function UserSuggestions({
  users,
  onSelect,
}: {
  users: readonly User[];
  onSelect: (user: User) => void;
}) {
  if (users.length === 0) return null;
  return (
    <View style={styles.list}>
      {users.map((user) => (
        <Pressable
          key={user.id}
          onPress={() => onSelect(user)}
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <Text numberOfLines={1} style={styles.name}>
            {user.name}
          </Text>
          <Text numberOfLines={1} style={styles.handle}>
            {user.username ?? user.email ?? ''}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    ...shadows.floating,
    backgroundColor: colors.card,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    borderRadius: radii['2xl'],
    borderWidth: 1,
    marginTop: 8,
    padding: 8,
  },
  row: {
    alignItems: 'center',
    borderRadius: radii.xl,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  pressed: { backgroundColor: colors.surface },
  name: {
    color: debtPalette.ink,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  handle: { color: colors.muted, fontSize: 12, maxWidth: '55%' },
});
