import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.track}>
      {options.map(([option, label]) => (
        <Pressable
          key={option}
          accessibilityRole="tab"
          accessibilityState={{ selected: value === option }}
          onPress={() => onChange(option)}
          style={[styles.segment, value === option && styles.active]}
        >
          <Text style={[styles.text, value === option && styles.activeText]}>
            {label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    backgroundColor: '#EEF2F7',
    borderRadius: 20,
    flexDirection: 'row',
    gap: 4,
    padding: 4,
  },
  segment: {
    alignItems: 'center',
    borderRadius: 16,
    flex: 1,
    height: 40,
    justifyContent: 'center',
  },
  active: {
    backgroundColor: colors.card,
    boxShadow: '0 4px 14px rgba(15, 23, 42, 0.08)',
  },
  text: { color: colors.muted, fontSize: 14, fontWeight: '600' },
  activeText: { color: colors.heading },
});
