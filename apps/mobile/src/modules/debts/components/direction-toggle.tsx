import { StyleSheet, View } from 'react-native';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/ui/text';
import { useI18n } from '@/lib/i18n';
import { colors, radii } from '@/theme';
import { debtPalette } from './styles';

type Direction = 'lent' | 'borrowed';

export function DirectionToggle({
  value,
  onChange,
}: {
  value: Direction;
  onChange: (direction: Direction) => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.row}>
      {(['lent', 'borrowed'] as const).map((direction) => (
        <Button
          key={direction}
          variant={value === direction ? 'default' : 'outline'}
          style={styles.option}
          onPress={() => onChange(direction)}
        >
          <Text
            numberOfLines={1}
            style={[styles.text, value === direction && styles.selectedText]}
          >
            {t(direction === 'lent' ? 'debts.lent' : 'debts.borrowed')}
          </Text>
        </Button>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  option: { borderRadius: radii['2xl'], flex: 1, paddingHorizontal: 8 },
  text: { color: debtPalette.ink, fontSize: 14, fontWeight: '500' },
  selectedText: { color: colors.primaryForeground },
});
