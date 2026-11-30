import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, fonts, radii } from '@/theme';

function Input({
  style,
  placeholderTextColor = colors.subtle,
  ...props
}: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={placeholderTextColor}
      style={[styles.input, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: 'rgba(229, 229, 229, 0.3)',
    borderColor: colors.input,
    borderRadius: radii.full,
    borderWidth: 1,
    color: colors.foreground,
    fontFamily: fonts.regular,
    fontSize: 15,
    height: 44,
    minWidth: 0,
    paddingHorizontal: 16,
    paddingVertical: 0,
  },
});

export { Input };
