import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { colors, fonts, radii } from '@/theme';

function Textarea({ style, multiline = true, ...props }: TextInputProps) {
  return (
    <TextInput
      multiline={multiline}
      textAlignVertical="top"
      style={[styles.textarea, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  textarea: {
    backgroundColor: 'rgba(229, 229, 229, 0.3)',
    borderColor: colors.input,
    borderRadius: radii['2xl'],
    borderWidth: 1,
    color: colors.foreground,
    fontFamily: fonts.regular,
    fontSize: 15,
    minHeight: 96,
    padding: 12,
  },
});

export { Textarea };
