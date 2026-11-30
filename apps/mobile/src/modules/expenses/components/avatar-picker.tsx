import { CheckIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors, radii } from '@/theme';
import { ParticipantAvatar } from './participant-avatar';

type Person = {
  id: string;
  name: string;
  label: string;
  image?: string | null;
};

export function AvatarPicker({
  title,
  hint,
  people,
  selectedIds,
  onPress,
}: {
  title: string;
  hint?: string;
  people: readonly Person[];
  selectedIds: readonly string[];
  onPress: (id: string) => void;
}) {
  return (
    <View>
      <View style={styles.heading}>
        <Text style={styles.title}>{title}</Text>
        {hint ? <Text style={styles.hint}>{hint}</Text> : null}
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {people.map((person) => {
          const selected = selectedIds.includes(person.id);
          return (
            <Pressable
              key={person.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              onPress={() => onPress(person.id)}
              style={styles.person}
            >
              <View style={[styles.ring, selected && styles.ringSelected]}>
                <ParticipantAvatar
                  name={person.name}
                  image={person.image}
                  size={40}
                />
              </View>
              <View style={[styles.radio, selected && styles.radioSelected]}>
                {selected ? (
                  <HugeiconsIcon icon={CheckIcon} size={10} color="#FFFFFF" />
                ) : null}
              </View>
              <Text numberOfLines={1} style={styles.name}>
                {person.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: { color: '#4B5563', fontSize: 14 },
  hint: { color: colors.subtle, fontSize: 12 },
  row: { gap: 12, paddingBottom: 4 },
  person: { alignItems: 'center', minWidth: 72 },
  ring: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: radii.full,
    borderWidth: 2,
    height: 44,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 44,
  },
  ringSelected: { borderColor: '#F43F5E' },
  radio: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#D1D5DB',
    borderRadius: radii.full,
    borderWidth: 1,
    height: 16,
    justifyContent: 'center',
    marginTop: 4,
    width: 16,
  },
  radioSelected: { backgroundColor: '#F43F5E', borderColor: '#F43F5E' },
  name: { color: '#4B5563', fontSize: 12, marginTop: 6, maxWidth: 60 },
});
