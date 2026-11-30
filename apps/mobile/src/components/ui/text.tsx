import {
  Text as NativeText,
  StyleSheet,
  type TextProps,
  type TextStyle,
} from 'react-native';
import { fontFamilyFor } from '@/theme';

// Each Poppins weight is its own embedded family, so the weight picks the family.
export function Text({ style, ...props }: TextProps) {
  const { fontWeight, fontFamily, ...rest }: TextStyle =
    StyleSheet.flatten(style) ?? {};
  return (
    <NativeText
      {...props}
      style={[rest, { fontFamily: fontFamily ?? fontFamilyFor(fontWeight) }]}
    />
  );
}
