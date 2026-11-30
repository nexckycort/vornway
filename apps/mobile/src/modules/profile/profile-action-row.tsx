import { ChevronRightIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react-native';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';
import { styles } from './profile.styles';

export function ProfileActionRow({
  icon,
  title,
  subtitle,
  trailing,
  onPress,
}: {
  icon: IconSvgElement;
  title: string;
  subtitle: string;
  trailing?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]}
    >
      <View style={styles.rowIcon}>
        <HugeiconsIcon icon={icon} size={20} color={colors.primary} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.rowTrailing}>
        {trailing ? (
          <Text style={styles.rowTrailingText}>{trailing}</Text>
        ) : null}
        <HugeiconsIcon
          icon={ChevronRightIcon}
          size={16}
          color={colors.subtle}
        />
      </View>
    </Pressable>
  );
}
