import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Input } from '@/components/ui/input';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors } from '@/theme';

export type DateFilterMode = 'all' | 'day' | 'range';

export function ReportFilters({
  mode,
  selectedDay,
  startDate,
  endDate,
  currencies,
  currency,
  onModeChange,
  onSelectedDayChange,
  onStartDateChange,
  onEndDateChange,
  onCurrencyChange,
}: {
  mode: DateFilterMode;
  selectedDay: string;
  startDate: string;
  endDate: string;
  currencies: string[];
  currency: string;
  onModeChange: (mode: DateFilterMode) => void;
  onSelectedDayChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onCurrencyChange: ((currency: string) => void) | undefined;
}) {
  const { t } = useI18n();
  const modes = [
    { value: 'all', label: t('groups.reports.rangeAll') },
    { value: 'day', label: t('groups.reports.day') },
    { value: 'range', label: t('groups.reports.range') },
  ] as const;
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {modes.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            active={mode === item.value}
            onPress={() => onModeChange(item.value)}
          />
        ))}
        {onCurrencyChange && currencies.length > 1
          ? currencies.map((item) => (
              <Chip
                key={item}
                label={item}
                active={item === currency}
                onPress={() => onCurrencyChange(item)}
              />
            ))
          : null}
      </ScrollView>
      {mode === 'day' ? (
        <Input
          value={selectedDay}
          onChangeText={onSelectedDayChange}
          placeholder={t('groups.reports.dayPlaceholder')}
          style={styles.input}
        />
      ) : null}
      {mode === 'range' ? (
        <View style={styles.rangeRow}>
          <Input
            value={startDate}
            onChangeText={onStartDateChange}
            placeholder={t('groups.reports.fromPlaceholder')}
            style={[styles.input, styles.rangeInput]}
          />
          <Input
            value={endDate}
            onChangeText={onEndDateChange}
            placeholder={t('groups.reports.toPlaceholder')}
            style={[styles.input, styles.rangeInput]}
          />
        </View>
      ) : null}
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10, marginTop: 16 },
  chips: { gap: 8 },
  chip: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  chipActive: { backgroundColor: colors.dark, borderColor: colors.dark },
  chipText: { color: '#3F3F46', fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: colors.primaryForeground },
  input: { backgroundColor: colors.card, borderColor: colors.border },
  rangeRow: { flexDirection: 'row', gap: 8 },
  rangeInput: { flex: 1 },
});
