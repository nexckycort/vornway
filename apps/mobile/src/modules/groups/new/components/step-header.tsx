import { ArrowLeftIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Text } from '@/components/ui/text';
import { colors } from '@/theme';

export function StepHeader({
  stepLabel,
  title,
  backLabel,
  onBack,
  children,
}: PropsWithChildren<{
  stepLabel: string;
  title: string;
  backLabel: string;
  onBack: () => void;
}>) {
  return (
    <View style={styles.header}>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={backLabel}
          hitSlop={8}
          onPress={onBack}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <HugeiconsIcon icon={ArrowLeftIcon} size={16} color={colors.text} />
        </Pressable>
        <View style={styles.titles}>
          <Text style={styles.step}>{stepLabel}</Text>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        </View>
        <View style={styles.spacer} />
      </View>
      {children}
    </View>
  );
}

export function SolidProgress({ value }: { value: number }) {
  return (
    <View style={styles.solidTrack}>
      <View style={[styles.solidFill, { width: `${value * 100}%` }]} />
    </View>
  );
}

export function GradientProgress({ value }: { value: number }) {
  return (
    <View style={styles.gradientTrack}>
      <View style={[styles.gradientFill, { width: `${value * 100}%` }]}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id="step-progress" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor="#FFC8DA" />
              <Stop offset="0.5" stopColor="#FD407F" />
              <Stop offset="1" stopColor="#D000BF" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#step-progress)" />
        </Svg>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.card,
    borderBottomColor: '#EEF2F7',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  back: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderColor: '#E5E7EB',
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  pressed: { opacity: 0.7 },
  titles: { alignItems: 'center', flex: 1, paddingHorizontal: 8 },
  step: { color: colors.subtle, fontSize: 11, fontWeight: '500' },
  title: { color: '#111827', fontSize: 16, fontWeight: '600' },
  spacer: { height: 36, width: 36 },
  solidTrack: { backgroundColor: '#F1F5F9', height: 4 },
  solidFill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    height: '100%',
  },
  gradientTrack: { backgroundColor: '#E9E9E9', height: 8 },
  gradientFill: {
    borderBottomRightRadius: 999,
    borderTopRightRadius: 999,
    height: '100%',
    overflow: 'hidden',
  },
});
